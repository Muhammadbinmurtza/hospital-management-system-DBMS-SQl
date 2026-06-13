import { useEffect, useState } from 'react';
import { api } from '../api/client';

interface Medicine {
  id: string;
  name: string;
  brand_name?: string;
  category?: string;
  unit: string;
  stock_quantity: number;
  reorder_level: number;
  unit_price: number;
  expiry_date?: string;
  supplier?: string;
}

export function Medicines() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [lowStock, setLowStock] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getMedicines(), api.getLowStock()])
      .then(([meds, low]) => { setMedicines(meds); setLowStock(low); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading medicines...</div>;

  return (
    <div>
      <h1>Pharmacy / Medicines</h1>

      {lowStock.length > 0 && (
        <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
          <strong>Low Stock Alert:</strong> {lowStock.map(m => m.name).join(', ')}
        </div>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Brand</th>
            <th>Category</th>
            <th>Unit</th>
            <th>Stock</th>
            <th>Reorder Level</th>
            <th>Unit Price</th>
            <th>Expiry</th>
            <th>Supplier</th>
          </tr>
        </thead>
        <tbody>
          {medicines.length === 0 ? (
            <tr><td colSpan={9} className="empty-cell">No medicines found</td></tr>
          ) : (
            medicines.map(m => (
              <tr key={m.id} style={m.stock_quantity <= m.reorder_level ? { background: '#fff5f5' } : {}}>
                <td>{m.name}</td>
                <td>{m.brand_name || '-'}</td>
                <td>{m.category || '-'}</td>
                <td>{m.unit}</td>
                <td>{m.stock_quantity}</td>
                <td>{m.reorder_level}</td>
                <td>${(m.unit_price ?? 0).toFixed(2)}</td>
                <td>{m.expiry_date || '-'}</td>
                <td>{m.supplier || '-'}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
