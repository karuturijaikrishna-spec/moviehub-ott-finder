import { History, Clock } from 'lucide-react';

const SearchHistoryList = ({ history, onSelect }) => {
  if (!history || history.length === 0) {
    return (
      <div className="glass-panel history-sidebar">
        <h3><History size={20} /> Recent Searches</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          No recent searches.
        </p>
      </div>
    );
  }

  // Deduplicate history to show unique queries
  const uniqueHistory = [];
  const seenQueries = new Set();
  for (const item of history) {
    const qLower = item.query.toLowerCase();
    if (!seenQueries.has(qLower)) {
      seenQueries.add(qLower);
      uniqueHistory.push(item);
    }
  }

  return (
    <div className="glass-panel history-sidebar">
      <h3><History size={20} /> Recent Searches</h3>
      <div className="history-list">
        {uniqueHistory.slice(0, 10).map((item) => (
          <div 
            key={item.id} 
            className="history-item"
            onClick={() => onSelect(item.query)}
          >
            <span className="history-query">{item.query}</span>
            <span className="history-time">
              <Clock size={12} style={{display:'inline', marginRight:'4px'}}/>
              {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchHistoryList;
