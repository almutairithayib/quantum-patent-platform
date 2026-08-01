import api from './api';

export const patentService = {
  analyzePatent: async (title, abstract, persona = 'researcher') => {
    try {
      const response = await api.post('/analyze', {
        title,
        abstract,
        persona
      });
      return response.data;
    } catch (error) {
      console.error("Error analyzing patent:", error);
      throw error;
    }
  },

  getClusters: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.sector) params.append('sector', filters.sector);
      if (filters.status) params.append('status', filters.status);
      
      const response = await api.get(`/explorer?${params.toString()}`);
      
      // If we need to filter by keyword locally (since backend doesn't support it yet)
      let data = response.data;
      if (filters.keyword) {
        data = data.filter(d => d.title.toLowerCase().includes(filters.keyword.toLowerCase()));
      }
      return data;
    } catch (error) {
      console.error("Error fetching clusters:", error);
      throw error;
    }
  },

  getDashboardTrends: async () => {
    // Simulating an API call to GET /trends
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          overview: {
            totalPatents: 21865,
            activeSectors: 7,
            topCompanies: ['IBM', 'Google', 'Intel', 'Microsoft']
          },
          sectorDistribution: [
            { name: 'Cybersecurity', value: 4500 },
            { name: 'Communication', value: 3800 },
            { name: 'Healthcare', value: 2100 },
            { name: 'Energy', value: 1500 },
            { name: 'Materials', value: 3200 },
            { name: 'Finance', value: 1800 },
            { name: 'Theoretical Computing', value: 4965 }
          ],
          yearlyTrends: [
            { year: '2010', volume: 150 },
            { year: '2012', volume: 300 },
            { year: '2014', volume: 800 },
            { year: '2016', volume: 1200 },
            { year: '2018', volume: 2500 },
            { year: '2020', volume: 4500 },
            { year: '2022', volume: 8000 },
            { year: '2024', volume: 14000 },
            { year: '2026', volume: 21865 }
          ],
          topKeywords: [
            { text: 'encryption', weight: 95 },
            { text: 'qubit', weight: 88 },
            { text: 'cryptography', weight: 75 },
            { text: 'algorithm', weight: 70 },
            { text: 'entanglement', weight: 65 }
          ],
          companyComparison: [
            { name: 'IBM', volume: 3200 },
            { name: 'Google', volume: 2800 },
            { name: 'Intel', volume: 2100 },
            { name: 'Microsoft', volume: 1900 }
          ]
        });
      }, 500);
    });
  }
};
