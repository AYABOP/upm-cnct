export default function DataPanel({ title, items, renderItem, emptyText }) {
  return (
    <section className="data-panel">
      <div className="panel-head">
        <h3>{title}</h3>
      </div>

      {items?.length ? (
        <div className="panel-list">
          {items.map((item, index) => (
            <div className="panel-list-item" key={item.objectId || item.id || index}>
              {renderItem(item)}
            </div>
          ))}
        </div>
      ) : (
        <p className="empty-text">{emptyText}</p>
      )}
    </section>
  );
}
