import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCreateRequestMutation } from '../../features/requests/requestsApi';
import { useGetCategoriesQuery } from '../../features/categories/categoriesApi';

const ManagerAssignPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: categories } = useGetCategoriesQuery();
  const [createRequest, { isLoading: isRequesting }] = useCreateRequestMutation();

  const [formData, setFormData] = useState({ category_id: '', reason: '' });
  const [employeeName, setEmployeeName] = useState('');
  const [employeeReason, setEmployeeReason] = useState('');
  const [managerComment, setManagerComment] = useState('');
  const [isMyself, setIsMyself] = useState(false);
  const [isCategoryLocked, setIsCategoryLocked] = useState(false);
  const [fallbackCategoryName, setFallbackCategoryName] = useState('');

  useEffect(() => {
    if (location.state) {
      const {
        employeeName,
        categoryId,
        categoryName,
        employeeReason,
        managerComment,
        strictCategory,
        isRedirected,
      } = location.state;

      const resolvedCategoryId =
        categoryId !== undefined && categoryId !== null ? String(categoryId) : '';

      setFormData({
        category_id: resolvedCategoryId,
        reason: employeeReason || '',
      });
      setEmployeeName(employeeName || '');
      setEmployeeReason(employeeReason || '');
      setManagerComment(managerComment || '');
      setFallbackCategoryName(categoryName || '');
      setIsMyself(false);
      setIsCategoryLocked(
        Boolean(strictCategory || isRedirected) && Boolean(resolvedCategoryId)
      );
    } else {
      setIsMyself(true);
      setEmployeeName('Myself (Manager)');
      setIsCategoryLocked(false);
      setFallbackCategoryName('');
    }
  }, [location.state]);

  const handleRequest = async (e) => {
    e.preventDefault();
    try {
      await createRequest({
        ...formData,
        is_self_request: isMyself,
      }).unwrap();

      setFormData({ category_id: '', reason: '' });
      setIsCategoryLocked(false);
      alert(
        isMyself
          ? 'Request auto-approved by Manager and sent to Reporting Manager!'
          : 'Request sent to Reporting Manager successfully!'
      );
      navigate('/manager/requests');
    } catch (err) {
      alert(err?.data?.error || 'Failed to send request');
    }
  };

  const hasMatchingCategory = categories?.some(
    (cat) => String(cat.category_id) === String(formData.category_id)
  );

  return (
    <div className="p-6">
      <div className="bg-white p-6 rounded-xl shadow-md max-w-2xl mb-8 border border-gray-100">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">
          {isMyself
            ? 'Request Asset for Myself (From RM)'
            : 'Request Asset from Reporting Manager'}
        </h1>

        {!isMyself && employeeName && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-700">
              <strong>Employee:</strong> {employeeName}
            </p>
            <p className="text-sm text-blue-700">
              <strong>Employee&apos;s Reason:</strong> {employeeReason || 'N/A'}
            </p>
            <p className="text-sm text-blue-700">
              <strong>Your Comment (Manager):</strong> {managerComment || 'N/A'}
            </p>
            <p className="text-xs text-blue-500 mt-1">
              This request is for the above employee.
            </p>
          </div>
        )}

        <form onSubmit={handleRequest} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2">
              Select Asset Category
            </label>
            <select
              required
              disabled={isCategoryLocked}
              value={formData.category_id}
              onChange={(e) =>
                setFormData({ ...formData, category_id: e.target.value })
              }
              className={`w-full p-2 border rounded-lg ${
                isCategoryLocked ? 'bg-gray-100 text-gray-700 cursor-not-allowed' : ''
              }`}
            >
              <option value="">-- Choose Category --</option>
              {!hasMatchingCategory && formData.category_id && (
                <option value={formData.category_id}>
                  {fallbackCategoryName || `Category #${formData.category_id}`}
                </option>
              )}
              {categories?.map((cat) => (
                <option key={cat.category_id} value={String(cat.category_id)}>
                  {cat.category_name}
                </option>
              ))}
            </select>
            {isCategoryLocked && (
              <p className="text-xs text-gray-500 mt-1">
                Category is locked to match the employee&apos;s approved request.
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Reason</label>
            <input
              type="text"
              required
              placeholder="Why do you need this?"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="w-full p-2 border rounded-lg"
            />
          </div>
          <button
            type="submit"
            disabled={isRequesting}
            className="text-white p-3 rounded-lg font-bold mt-2 transition-all hover:opacity-90"
            style={{ backgroundColor: 'var(--primary-color)' }}
          >
            {isRequesting
              ? 'Sending Request...'
              : 'Send Request to Reporting Manager'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ManagerAssignPage;