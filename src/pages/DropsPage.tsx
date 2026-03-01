import { useState } from 'react';
import Layout from '../components/Layout';
import Toast, { ToastType } from '../components/Toast';
import api from '../api/axios';
import { DropFormData } from '../types/oneOfOne';
import { useTheme } from '../auth/ThemeContext';

export default function DropsPage() {
  const { theme } = useTheme();
  const [formData, setFormData] = useState<DropFormData>({
    productName: '',
    releaseDate: '',
    description: '',
    manufacturer: '',
    imageUrl: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setToast(null);

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(formData.releaseDate)) {
      setToast({ message: 'Invalid date format. Use YYYY-MM-DD', type: 'error' });
      setSubmitting(false);
      return;
    }

    try {
      await api.post('/drops', formData);
      setToast({ message: 'Drop added successfully', type: 'success' });
      setFormData({
        productName: '',
        releaseDate: '',
        description: '',
        manufacturer: '',
        imageUrl: '',
      });
    } catch (error) {
      setToast({ message: 'Failed to add drop. Please try again.', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const isFormValid =
    formData.productName &&
    formData.releaseDate &&
    formData.description &&
    formData.manufacturer &&
    formData.imageUrl;

  return (
    <Layout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="max-w-2xl mx-auto">
        <div className={`p-6 rounded shadow ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Add New Drop</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="productName" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Product Name <span className="text-red-600">*</span>
              </label>
              <input
                id="productName"
                name="productName"
                type="text"
                value={formData.productName}
                onChange={handleChange}
                required
                className={`w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
              />
            </div>

            <div>
              <label htmlFor="releaseDate" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Release Date (YYYY-MM-DD) <span className="text-red-600">*</span>
              </label>
              <input
                id="releaseDate"
                name="releaseDate"
                type="text"
                value={formData.releaseDate}
                onChange={handleChange}
                placeholder="2024-12-25"
                required
                className={`w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'}`}
              />
            </div>

            <div>
              <label htmlFor="manufacturer" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Manufacturer <span className="text-red-600">*</span>
              </label>
              <input
                id="manufacturer"
                name="manufacturer"
                type="text"
                value={formData.manufacturer}
                onChange={handleChange}
                required
                className={`w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
              />
            </div>

            <div>
              <label htmlFor="imageUrl" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Image URL <span className="text-red-600">*</span>
              </label>
              <input
                id="imageUrl"
                name="imageUrl"
                type="url"
                value={formData.imageUrl}
                onChange={handleChange}
                required
                className={`w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
              />
            </div>

            <div>
              <label htmlFor="description" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Description <span className="text-red-600">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={4}
                className={`w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !isFormValid}
              className="w-full bg-blue-600 text-white py-2 rounded font-medium hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed"
            >
              {submitting ? 'Adding Drop...' : 'Add Drop'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
