import { useEffect, useMemo, useState } from 'react';

export function useTrafficData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const response = await fetch('/traffic_summary.json');
        if (!response.ok) {
          throw new Error('Không tải được dữ liệu.');
        }

        const json = await response.json();
        if (active) {
          setData(json);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Lỗi không xác định');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  const hasData = useMemo(() => Boolean(data?.segments?.length), [data]);

  return {
    data,
    loading,
    error,
    hasData,
  };
}
