import { motion } from 'framer-motion';
import FileUploader from '@/components/dashboard/FileUploader';
import PredictionsTable from '@/components/dashboard/PredictionsTable';
import { useChurnData } from '@/contexts/ChurnDataContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const UploadPage = () => {
  const { predictions, uploadedFileName } = useChurnData();

  return (
    <div className="p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-2xl font-bold text-foreground mb-1">Upload Data</h2>
        <p className="text-muted-foreground">
          Upload your customer data to run churn predictions
        </p>
      </motion.div>

      <FileUploader />

      {predictions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="border-border stat-card-shadow">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">
                Prediction Results
                {uploadedFileName && (
                  <span className="text-sm font-normal text-muted-foreground ml-2">
                    from {uploadedFileName}
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PredictionsTable data={predictions} />
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
};

export default UploadPage;
