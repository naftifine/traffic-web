import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { levelLabels } from '../utils/traffic';
import { useTrafficData } from '../utils/useTrafficData';

function AnalysisPage() {
  const { data, loading, error } = useTrafficData();

  if (loading) {
    return <p className="loading">Đang phân tích dữ liệu...</p>;
  }

  if (error) {
    return <p className="error">{error}</p>;
  }

  const summaryByLevel = data.summaryByLevel || {};
  const chartData = [
    {
      level: levelLabels.smooth,
      count: summaryByLevel.smooth || 0,
      avgScore: Number((summaryByLevel.smoothAvgScore || 0).toFixed(3)),
    },
    {
      level: levelLabels.slow,
      count: summaryByLevel.slow || 0,
      avgScore: Number((summaryByLevel.slowAvgScore || 0).toFixed(3)),
    },
    {
      level: levelLabels.heavy,
      count: summaryByLevel.heavy || 0,
      avgScore: Number((summaryByLevel.heavyAvgScore || 0).toFixed(3)),
    },
  ];

  return (
    <div className="analysis-page">
      <section className="page-head">
        <div>
          <h2>Đánh giá mức độ kẹt xe</h2>
          <p>
            Tổng số đoạn đường đã xử lý: <strong>{data.totalSegments}</strong> | Thời điểm mẫu gần nhất:{' '}
            <strong>{data.timeStamp}</strong>
          </p>
        </div>
      </section>

      <section className="stats-grid">
        <article>
          <h3>Điểm nghẽn trung bình</h3>
          <p>{(data.avgScore * 100).toFixed(1)}%</p>
        </article>
        <article>
          <h3>Nhiệt độ trung bình</h3>
          <p>{data.avgMaxTemperature.toFixed(1)}°C</p>
        </article>
        <article>
          <h3>Lượng mưa trung bình</h3>
          <p>{data.avgPrecipitation.toFixed(2)} mm</p>
        </article>
      </section>

      <section className="chart-box">
        <h3>Phân bố mức độ kẹt xe</h3>
        <ResponsiveContainer width="100%" height={340}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="level" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="count" name="Số đoạn đường" fill="#de4b39" />
            <Bar dataKey="avgScore" name="Điểm trung bình" fill="#17467a" />
          </BarChart>
        </ResponsiveContainer>
      </section>

      <section className="hotspots">
        <h3>Top đoạn đường có nguy cơ kẹt xe cao</h3>
        <div className="hotspot-list">
          {(data.hotspots || []).map((item) => (
            <article key={item.id} className="hotspot-card">
              <h4>{item.name}</h4>
              <p>Điểm kẹt xe: {(item.score * 100).toFixed(1)}%</p>
              <p>Tốc độ hiện tại: {item.currentSpeed} km/h</p>
              <p>Tốc độ lý tưởng: {item.freeFlowSpeed} km/h</p>
              <p>Thời tiết: {item.weatherDescription}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default AnalysisPage;
