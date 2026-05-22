import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Download, Printer, QrCode as QrCodeIcon } from 'lucide-react';
import QRCode from 'qrcode';
import { tablesAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function QRCodes() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const canvasRefs = useRef({});

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      const { data } = await tablesAPI.getAll();
      setTables(data);
      
      // Generate QR codes after tables are loaded
      setTimeout(() => {
        data.forEach(table => {
          generateQRCode(table);
        });
      }, 100);
    } catch (error) {
      toast.error('Failed to load tables');
    } finally {
      setLoading(false);
    }
  };

  const generateQRCode = async (table) => {
    const canvas = canvasRefs.current[table._id];
    if (!canvas) return;

    const url = `${window.location.origin}/customer-order/${table.qrCode}`;
    
    try {
      await QRCode.toCanvas(canvas, url, {
        width: 200,
        margin: 2,
        color: {
          dark: '#7c3aed',
          light: '#ffffff'
        }
      });
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  };

  const downloadQRCode = (table) => {
    const canvas = canvasRefs.current[table._id];
    if (!canvas) return;

    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `${table.name}-QR.png`;
    link.href = url;
    link.click();
    toast.success(`QR code downloaded for ${table.name}`);
  };

  const printQRCode = (table) => {
    const canvas = canvasRefs.current[table._id];
    if (!canvas) return;

    const printWindow = window.open('', '_blank');
    const url = canvas.toDataURL('image/png');
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Print QR Code - ${table.name}</title>
          <style>
            body {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              font-family: Arial, sans-serif;
            }
            .container {
              text-align: center;
              padding: 40px;
              border: 2px solid #7c3aed;
              border-radius: 20px;
            }
            h1 {
              color: #7c3aed;
              margin-bottom: 10px;
            }
            .table-name {
              font-size: 32px;
              font-weight: bold;
              margin: 20px 0;
            }
            img {
              margin: 20px 0;
            }
            .instructions {
              margin-top: 20px;
              font-size: 18px;
              color: #666;
            }
            @media print {
              body {
                margin: 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>Odoo POS Cafe</h1>
            <div class="table-name">${table.name}</div>
            <img src="${url}" alt="QR Code" />
            <div class="instructions">
              Scan to order
            </div>
          </div>
        </body>
      </html>
    `);
    
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  const printAllQRCodes = () => {
    const printWindow = window.open('', '_blank');
    
    let htmlContent = `
      <html>
        <head>
          <title>Print All QR Codes</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
            }
            .grid {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 30px;
            }
            .qr-card {
              text-align: center;
              padding: 20px;
              border: 2px solid #7c3aed;
              border-radius: 15px;
              page-break-inside: avoid;
            }
            h1 {
              color: #7c3aed;
              font-size: 18px;
              margin-bottom: 5px;
            }
            .table-name {
              font-size: 24px;
              font-weight: bold;
              margin: 10px 0;
            }
            .instructions {
              margin-top: 10px;
              font-size: 14px;
              color: #666;
            }
            @media print {
              body {
                margin: 0;
                padding: 10mm;
              }
              .grid {
                gap: 15px;
              }
            }
          </style>
        </head>
        <body>
          <div class="grid">
    `;

    tables.forEach(table => {
      const canvas = canvasRefs.current[table._id];
      if (canvas) {
        const url = canvas.toDataURL('image/png');
        htmlContent += `
          <div class="qr-card">
            <h1>Odoo POS Cafe</h1>
            <div class="table-name">${table.name}</div>
            <img src="${url}" alt="QR Code" width="150" />
            <div class="instructions">Scan to order</div>
          </div>
        `;
      }
    });

    htmlContent += `
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">QR Codes</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Generate and print QR codes for customer ordering
          </p>
        </div>
        
        <button
          onClick={printAllQRCodes}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <Printer size={20} />
          Print All
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {tables.map((table, index) => (
          <motion.div
            key={table._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6"
          >
            <div className="text-center mb-4">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                {table.name}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Capacity: {table.capacity}
              </p>
            </div>

            <div className="flex justify-center mb-4 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <canvas
                ref={el => canvasRefs.current[table._id] = el}
                className="max-w-full"
              />
            </div>

            <div className="text-center mb-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 font-mono break-all">
                {table.qrCode}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => downloadQRCode(table)}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm"
              >
                <Download size={16} />
                Download
              </button>
              <button
                onClick={() => printQRCode(table)}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
              >
                <Printer size={16} />
                Print
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
        <div className="flex items-start gap-3">
          <QrCodeIcon className="w-6 h-6 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
              How to use QR Codes
            </h3>
            <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
              <li>• Print QR codes and place them on each table</li>
              <li>• Customers scan the QR code with their phone camera</li>
              <li>• They can browse menu and place orders directly</li>
              <li>• Orders appear automatically in your POS system</li>
              <li>• No app installation required for customers</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
