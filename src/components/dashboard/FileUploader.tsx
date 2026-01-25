import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileSpreadsheet, X, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useChurnData, PredictionResult } from '@/contexts/ChurnDataContext';
import * as XLSX from 'xlsx';

const API_URL = 'https://churn-prediction-api-a6ei.onrender.com/predict';

const FileUploader = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<Record<string, unknown>[]>([]);
  const [dragActive, setDragActive] = useState(false);
  
  const { 
    setPredictions, 
    setUploadedFileName, 
    isLoading, 
    setIsLoading, 
    error, 
    setError 
  } = useChurnData();

  const parseFile = async (file: File): Promise<Record<string, unknown>[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);
          resolve(jsonData as Record<string, unknown>[]);
        } catch (err) {
          reject(new Error('Failed to parse file'));
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsBinaryString(file);
    });
  };

  const handleFile = useCallback(async (selectedFile: File) => {
    const validTypes = [
      'text/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];
    
    const extension = selectedFile.name.split('.').pop()?.toLowerCase();
    const isValidExtension = ['csv', 'xls', 'xlsx'].includes(extension || '');
    
    if (!validTypes.includes(selectedFile.type) && !isValidExtension) {
      setError('Please upload a CSV or Excel file');
      return;
    }

    setError(null);
    setFile(selectedFile);
    setUploadedFileName(selectedFile.name);

    try {
      const data = await parseFile(selectedFile);
      setPreview(data.slice(0, 5));
    } catch (err) {
      setError('Failed to parse file. Please check the format.');
    }
  }, [setError, setUploadedFileName]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreview([]);
    setError(null);
    setUploadedFileName(null);
  };

  const runPrediction = async () => {
    if (!file) return;

    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(API_URL, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `API error: ${response.status}`);
      }

      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Backend returned non-JSON response. Please ensure your /predict endpoint returns JSON data, not a file download.');
      }

      const result = await response.json();
      
      // Process the result - API returns { data: [...] } structure
      const rawData = result.data || result.predictions || result;
      const dataArray = Array.isArray(rawData) ? rawData : [];
      
      const predictions: PredictionResult[] = dataArray.map(
        (item: Record<string, unknown>, index: number) => {
          const prob = Number(item.churn_probability || item.Churn_Probability || item.probability || 0);
          return {
            customer_id: String(item.customer_id || item.customerID || item.CustomerID || `Customer_${index + 1}`),
            churn_probability: prob,
            risk_level: String(item.risk_level || item.Risk_Level || 
              (prob > 0.7 ? 'High' : prob > 0.4 ? 'Medium' : 'Low')) as 'High' | 'Medium' | 'Low',
          };
        }
      );

      setPredictions(predictions);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      if (errorMessage.includes('Failed to fetch') || errorMessage.includes('NetworkError')) {
        setError('Unable to connect to the prediction API. This is likely a CORS issue - please ensure your backend allows requests from this domain.');
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const previewColumns = preview.length > 0 ? Object.keys(preview[0]) : [];

  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card 
          className={`border-2 border-dashed transition-colors ${
            dragActive 
              ? 'border-primary bg-accent/50' 
              : 'border-border hover:border-primary/50'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <CardContent className="py-12">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent flex items-center justify-center">
                <Upload className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Upload your customer data
              </h3>
              <p className="text-muted-foreground mb-4">
                Drag and drop or click to select a CSV or Excel file
              </p>
              <label>
                <input
                  type="file"
                  accept=".csv,.xls,.xlsx"
                  onChange={handleChange}
                  className="hidden"
                />
                <Button variant="outline" className="cursor-pointer" asChild>
                  <span>Select File</span>
                </Button>
              </label>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Error Alert */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>

      {/* File Info & Preview */}
      <AnimatePresence>
        {file && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-border stat-card-shadow">
              <CardContent className="pt-6">
                {/* File Info */}
                <div className="flex items-center justify-between mb-6 p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileSpreadsheet className="w-10 h-10 text-primary" />
                    <div>
                      <p className="font-medium text-foreground">{file.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={clearFile}>
                    <X className="w-5 h-5" />
                  </Button>
                </div>

                {/* Preview Table */}
                {preview.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-muted-foreground mb-3">
                      Preview (first 5 rows)
                    </h4>
                    <div className="border rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader className="bg-muted/50">
                          <TableRow>
                            {previewColumns.slice(0, 5).map((col) => (
                              <TableHead key={col} className="font-semibold">
                                {col}
                              </TableHead>
                            ))}
                            {previewColumns.length > 5 && (
                              <TableHead className="font-semibold">...</TableHead>
                            )}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {preview.map((row, i) => (
                            <TableRow key={i}>
                              {previewColumns.slice(0, 5).map((col) => (
                                <TableCell key={col}>
                                  {String(row[col] ?? '')}
                                </TableCell>
                              ))}
                              {previewColumns.length > 5 && (
                                <TableCell>...</TableCell>
                              )}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}

                {/* Run Prediction Button */}
                <Button
                  onClick={runPrediction}
                  disabled={isLoading}
                  className="w-full h-12 churn-gradient text-primary-foreground font-semibold"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Running Prediction...
                    </>
                  ) : (
                    'Run Churn Prediction'
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FileUploader;
