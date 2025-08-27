import React, { useState, useRef, useEffect } from 'react';
import { Download, BarChart3, LineChart, PieChart, ScatterChart as Scatter } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line, Pie, Scatter as ScatterChart } from 'react-chartjs-2';
import { FileUpload, ChartAnalysis } from '../../types';
import { saveChartAnalysis } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface ChartGeneratorProps {
  file: FileUpload;
}

export const ChartGenerator: React.FC<ChartGeneratorProps> = ({ file }) => {
  const [selectedXAxis, setSelectedXAxis] = useState('');
  const [selectedYAxis, setSelectedYAxis] = useState('');
  const [chartType, setChartType] = useState<'line' | 'bar' | 'pie' | 'scatter'>('bar');
  const [chartData, setChartData] = useState<any>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  const chartTypes = [
    { type: 'bar' as const, label: 'Bar Chart', icon: BarChart3 },
    { type: 'line' as const, label: 'Line Chart', icon: LineChart },
    { type: 'pie' as const, label: 'Pie Chart', icon: PieChart },
    { type: 'scatter' as const, label: 'Scatter Plot', icon: Scatter },
  ];

  useEffect(() => {
    if (selectedXAxis && selectedYAxis) {
      generateChart();
    }
  }, [selectedXAxis, selectedYAxis, chartType]);

  const generateChart = () => {
    const fullData = JSON.parse(sessionStorage.getItem(`file_data_${file.id}`) || '[]');
    
    if (!fullData.length) return;

    const labels = fullData.map((row: any) => row[selectedXAxis]).slice(0, 20); // Limit to 20 points
    const values = fullData.map((row: any) => {
      const val = row[selectedYAxis];
      return typeof val === 'number' ? val : parseFloat(val) || 0;
    }).slice(0, 20);

    let data;
    const colors = [
      '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
      '#06B6D4', '#84CC16', '#F97316', '#EC4899', '#6366F1'
    ];

    switch (chartType) {
      case 'pie':
        data = {
          labels,
          datasets: [{
            data: values,
            backgroundColor: colors,
            borderColor: colors.map(c => c + '80'),
            borderWidth: 2,
          }],
        };
        break;
      case 'scatter':
        data = {
          datasets: [{
            label: `${selectedXAxis} vs ${selectedYAxis}`,
            data: labels.map((label: any, index: number) => ({
              x: typeof label === 'number' ? label : index,
              y: values[index],
            })),
            backgroundColor: '#3B82F6',
            borderColor: '#1D4ED8',
          }],
        };
        break;
      default:
        data = {
          labels,
          datasets: [{
            label: selectedYAxis,
            data: values,
            backgroundColor: chartType === 'line' ? 'rgba(59, 130, 246, 0.1)' : '#3B82F6',
            borderColor: '#1D4ED8',
            borderWidth: 2,
            fill: chartType === 'line',
          }],
        };
    }

    setChartData(data);
  };

  const handleGenerateChart = () => {
    if (!selectedXAxis || !selectedYAxis) return;

    const analysis: ChartAnalysis = {
      id: Date.now().toString(),
      userId: user!.id,
      fileId: file.id,
      fileName: file.fileName,
      chartType,
      xAxis: selectedXAxis,
      yAxis: selectedYAxis,
      createdAt: new Date().toISOString(),
      chartData,
    };

    saveChartAnalysis(analysis);
    
    // Update file analysis count
    const updatedFile = { ...file, analysisCount: file.analysisCount + 1 };
    const files = JSON.parse(localStorage.getItem('excel_files') || '[]');
    const fileIndex = files.findIndex((f: FileUpload) => f.id === file.id);
    if (fileIndex !== -1) {
      files[fileIndex] = updatedFile;
      localStorage.setItem('excel_files', JSON.stringify(files));
    }
  };

  const downloadAsPNG = async () => {
    if (!chartRef.current) return;

    try {
      const canvas = await html2canvas(chartRef.current);
      const link = document.createElement('a');
      link.download = `chart_${file.fileName}_${Date.now()}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } catch (error) {
      console.error('Failed to download PNG:', error);
    }
  };

  const downloadAsPDF = async () => {
    if (!chartRef.current) return;

    try {
      const canvas = await html2canvas(chartRef.current);
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF();
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`chart_${file.fileName}_${Date.now()}.pdf`);
    } catch (error) {
      console.error('Failed to download PDF:', error);
    }
  };

  const renderChart = () => {
    if (!chartData) return null;

    const options = {
      responsive: true,
      plugins: {
        legend: {
          position: 'top' as const,
        },
        title: {
          display: true,
          text: `${selectedXAxis} vs ${selectedYAxis}`,
        },
      },
      scales: chartType === 'pie' ? {} : {
        x: {
          title: {
            display: true,
            text: selectedXAxis,
          },
        },
        y: {
          title: {
            display: true,
            text: selectedYAxis,
          },
        },
      },
    };

    switch (chartType) {
      case 'line':
        return <Line data={chartData} options={options} />;
      case 'pie':
        return <Pie data={chartData} options={options} />;
      case 'scatter':
        return <ScatterChart data={chartData} options={options} />;
      default:
        return <Bar data={chartData} options={options} />;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Generate Chart: {file.fileName}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Chart Type
          </label>
          <div className="grid grid-cols-2 gap-2">
            {chartTypes.map(({ type, label, icon: Icon }) => (
              <button
                key={type}
                onClick={() => setChartType(type)}
                className={`flex items-center space-x-2 p-2 rounded-md text-sm transition-colors ${
                  chartType === type
                    ? 'bg-blue-100 text-blue-700 border-blue-300'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                } border`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            X-Axis
          </label>
          <select
            value={selectedXAxis}
            onChange={(e) => setSelectedXAxis(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select column...</option>
            {file.columns.map((column) => (
              <option key={column} value={column}>
                {column}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Y-Axis
          </label>
          <select
            value={selectedYAxis}
            onChange={(e) => setSelectedYAxis(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select column...</option>
            {file.columns.map((column) => (
              <option key={column} value={column}>
                {column}
              </option>
            ))}
          </select>
        </div>
      </div>

      {chartData && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <button
              onClick={handleGenerateChart}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Save Analysis
            </button>
            
            <div className="flex space-x-2">
              <button
                onClick={downloadAsPNG}
                className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>PNG</span>
              </button>
              <button
                onClick={downloadAsPDF}
                className="flex items-center space-x-2 px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>PDF</span>
              </button>
            </div>
          </div>

          <div ref={chartRef} className="bg-white p-4 rounded-lg border">
            {renderChart()}
          </div>
        </div>
      )}
    </div>
  );
};