'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

interface TestResponse {
  success: boolean;
  message: string;
  timestamp: string;
  database?: {
    connected: boolean;
    currentTime: string;
    version: string;
  };
  environment?: {
    databaseUrl: string;
    nodeEnv: string;
  };
  logs: string[];
  error?: string;
  errorType?: string;
  troubleshooting?: string[];
}

const HomePage = () => {
  const [testData, setTestData] = useState<TestResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<string[]>([]);

  const fetchTestData = async () => {
    try {
      setLoading(true);
      setLogs([`[${new Date().toISOString()}] Fetching test API...`]);
      
      const response = await fetch('/api/test');
      const data: TestResponse = await response.json();
      
      setTestData(data);
      setLogs(data.logs || []);
      
      // Log to console as well
      console.log('Test API Response:', data);
      data.logs?.forEach((log) => console.log(log));
    } catch (error) {
      const errorMessage = `[${new Date().toISOString()}] Failed to fetch test API: ${(error as Error).message}`;
      setLogs([errorMessage]);
      console.error('Error fetching test API:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestData();
  }, []);

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat flex items-center justify-center p-4"
      style={{
        backgroundImage: "url('/BSUWall.jpg')",
      }}
    >
      {/* Main Content Container */}
      <div className="flex flex-col lg:flex-row gap-6 w-full max-w-7xl">
        {/* Welcome Box */}
        <div className="bg-[#faf0e6]/30 backdrop-blur-[25px] rounded-2xl px-10 py-12 text-center text-white shadow-lg flex-1">
          {/* Website Name */}
          <h1 className="text-[#fff] text-4xl md:text-6xl font-bold mb-6 drop-shadow-lg">
            Welcome to CoFi Tracker
          </h1>

          <h2 className="text-xl md:text-2xl mb-8 drop-shadow-lg underline">
            By ShoSage
          </h2>

          {/* Test API Status */}
          {testData && (
            <div className="mb-6 p-4 bg-black/30 rounded-lg">
              <p className={`text-sm font-semibold mb-2 ${testData.success ? 'text-green-300' : 'text-red-300'}`}>
                API Status: {testData.success ? '✓ Connected' : '✗ Error'}
              </p>
              {testData.errorType && (
                <p className="text-xs text-yellow-300 mb-1">
                  Error Type: {testData.errorType}
                </p>
              )}
              {testData.database && (
                <p className="text-xs text-gray-200">
                  DB: {testData.database.connected ? 'Connected' : 'Disconnected'}
                </p>
              )}
              {testData.environment && (
                <p className="text-xs text-gray-200 mt-1">
                  Environment: {testData.environment.nodeEnv}
                </p>
              )}
            </div>
          )}

          {/* Button to Login Page */}
          <Link href="/login">
            <button className="bg-[#671E1E] hover:bg-[#C0C0C0] text-white font-semibold py-3 px-8 rounded-lg shadow-lg transition duration-300 ease-in-out transform hover:scale-105">
              Go to Login
            </button>
          </Link>
        </div>

        {/* Logs Box */}
        <div className="bg-[#faf0e6]/30 backdrop-blur-[25px] rounded-2xl px-6 py-6 text-white shadow-lg flex-1 max-h-[600px] overflow-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold drop-shadow-lg">
              API Logs
            </h2>
            <button
              onClick={fetchTestData}
              disabled={loading}
              className="bg-[#671E1E] hover:bg-[#8B2E2E] disabled:bg-gray-600 disabled:cursor-not-allowed text-white text-xs font-semibold py-2 px-4 rounded-lg shadow transition duration-300"
            >
              {loading ? 'Testing...' : 'Retry Test'}
            </button>
          </div>
          
          {loading && (
            <p className="text-center text-gray-300">Loading logs...</p>
          )}
          
          <div className="space-y-1 font-mono text-xs">
            {logs.length === 0 && !loading && (
              <p className="text-gray-400 text-center">No logs available</p>
            )}
            {logs.map((log, index) => (
              <div
                key={index}
                className={`p-2 rounded ${
                  log.includes('Error') || log.includes('Failed') || log.includes('✗')
                    ? 'bg-red-500/20 text-red-200'
                    : log.includes('successful') || log.includes('success') || log.includes('✓')
                    ? 'bg-green-500/20 text-green-200'
                    : log.includes('WARNING') || log.includes('WARNING')
                    ? 'bg-yellow-500/20 text-yellow-200'
                    : 'bg-black/20 text-gray-200'
                }`}
              >
                {log}
              </div>
            ))}
          </div>
          
          {testData && testData.troubleshooting && testData.troubleshooting.length > 0 && (
            <div className="mt-4 p-3 bg-yellow-500/20 rounded border border-yellow-500/50">
              <p className="font-semibold mb-2 text-yellow-200">Troubleshooting Tips:</p>
              <ul className="list-disc list-inside space-y-1 text-xs text-yellow-100">
                {testData.troubleshooting.map((tip, index) => (
                  <li key={index}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
          
          {testData && (
            <div className="mt-4 p-3 bg-black/30 rounded text-xs">
              <p className="font-semibold mb-1">Response Details:</p>
              <pre className="text-gray-300 whitespace-pre-wrap break-words max-h-40 overflow-auto">
                {JSON.stringify(testData, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;