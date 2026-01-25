import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface PredictionResult {
  customer_id: string;
  churn_probability: number;
  risk_level: 'Low' | 'Medium' | 'High';
  [key: string]: string | number;
}

interface ChurnDataContextType {
  predictions: PredictionResult[];
  setPredictions: (data: PredictionResult[]) => void;
  uploadedFileName: string | null;
  setUploadedFileName: (name: string | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;
}

const ChurnDataContext = createContext<ChurnDataContextType | undefined>(undefined);

export const ChurnDataProvider = ({ children }: { children: ReactNode }) => {
  const [predictions, setPredictions] = useState<PredictionResult[]>([]);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <ChurnDataContext.Provider value={{
      predictions,
      setPredictions,
      uploadedFileName,
      setUploadedFileName,
      isLoading,
      setIsLoading,
      error,
      setError,
    }}>
      {children}
    </ChurnDataContext.Provider>
  );
};

export const useChurnData = () => {
  const context = useContext(ChurnDataContext);
  if (context === undefined) {
    throw new Error('useChurnData must be used within a ChurnDataProvider');
  }
  return context;
};
