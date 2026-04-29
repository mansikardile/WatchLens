import axios from 'axios';

const BASE = 'http://localhost:8000/api';

export const aiApi = {
  summarizePrediction: (predictionData: any) =>
    axios.post<{ summary: string }>(`${BASE}/ai/summarize-prediction`, predictionData).then(r => r.data),
  summarizeMarket: (marketData: any) =>
    axios.post<{ summary: string }>(`${BASE}/ai/summarize-market`, marketData).then(r => r.data),
};
