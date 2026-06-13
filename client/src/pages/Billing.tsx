import { useEffect, useState, FormEvent } from 'react';
import { api } from '../api/client';

interface InvoiceItem {
  id: string;
  description: string;
  category: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface Invoice {
  id: string;
  invoice_number: string;
  patient_id: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  status: string;
}

export function Billing() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    patient_id: '',
    items: [{ description: '', category: 'consultation', quantity: 1, unit_price: 0 }],
    discount: 0,
    tax: 0
  });
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    api.getInvoices().then(setInvoices).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const addItem = () => {
    setForm(f => ({
      ...f,
      items: [...f.items, { description: '', category: 'consultation', quantity: 1, unit_price: 0 }]
    }));
  };

  const removeItem = (idx: number) => {
    setForm(f => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));
  };

  const updateItem = (idx: number, field: string, value: any) => {
    setForm(f => ({
      ...f,
      items: f.items.map((item, i) => i === idx ? { ...item, [field]: value } : item)
    }));
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.createInvoice({
        patient_id: form.patient_id,
        items: form.items,
        discount: form.discount,
        tax: form.tax
      });
      setShowForm(false);
      setForm({ patient_id: '', items: [{ description: '', category: 'consultation', quantity: 1, unit_price: 0 }], discount: 0, tax: 0 });
      load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handlePay = async (id: string) => {
    try {
      await api.payInvoice(id);
      load();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <div className="loading">Loading invoices...</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Billing & Invoices</h1>
        <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setError(''); }}>
          {showForm ? 'Cancel' : 'Create Invoice'}
        </button>
      </div>

      {showForm && (
        <form className="card form-card" onSubmit={handleCreate}>
          <h3>New Invoice</h3>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-group">
            <label>Patient ID *</label>
            <input value={form.patient_id} onChange={e => setForm({ ...form, patient_id: e.target.value })} required />
          </div>
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label>Items</label>
              <button type="button" className="btn btn-sm btn-secondary" onClick={addItem}>+ Add Item</button>
            </div>
            {form.items.map((item, idx) => (
              <div key={idx} className="invoice-item-row">
                <input value={item.description} onChange={e => updateItem(idx, 'description', e.target.value)} placeholder="Description" required />
                <select value={item.category} onChange={e => updateItem(idx, 'category', e.target.value)}>
                  <option value="consultation">Consultation</option>
                  <option value="medicine">Medicine</option>
                  <option value="bed">Bed</option>
                  <option value="lab">Lab</option>
                  <option value="procedure">Procedure</option>
                </select>
                <input type="number" value={item.quantity} onChange={e => updateItem(idx, 'quantity', Number(e.target.value))} min={1} style={{ width: 80 }} />
                <input type="number" value={item.unit_price} onChange={e => updateItem(idx, 'unit_price', Number(e.target.value))} min={0} step={0.01} style={{ width: 100 }} placeholder="Price" />
                {form.items.length > 1 && (
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => removeItem(idx)}>X</button>
                )}
              </div>
            ))}
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Discount</label>
              <input type="number" value={form.discount} onChange={e => setForm({ ...form, discount: Number(e.target.value) })} min={0} step={0.01} />
            </div>
            <div className="form-group">
              <label>Tax</label>
              <input type="number" value={form.tax} onChange={e => setForm({ ...form, tax: Number(e.target.value) })} min={0} step={0.01} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Create Invoice</button>
        </form>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Invoice #</th>
            <th>Patient ID</th>
            <th>Items</th>
            <th>Subtotal</th>
            <th>Total</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {invoices.length === 0 ? (
            <tr><td colSpan={7} className="empty-cell">No invoices found</td></tr>
          ) : (
            invoices.map(inv => (
              <tr key={inv.id}>
                <td>{inv.invoice_number}</td>
                <td>{(inv.patient_id ?? '').substring(0, 8)}...</td>
                <td>{inv.items?.length ?? 0} item(s)</td>
                <td>${(inv.subtotal ?? 0).toFixed(2)}</td>
                <td>${(inv.total ?? 0).toFixed(2)}</td>
                <td><span className={`badge badge-${inv.status}`}>{inv.status}</span></td>
                <td className="actions">
                  {inv.status !== 'paid' && (
                    <button className="btn btn-sm btn-success" onClick={() => handlePay(inv.id)}>Mark Paid</button>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
