import { useState, useEffect } from 'react';
import { Plus, Minus } from 'lucide-react';
import axios from 'axios';

export default function CuteOrderForm() {
  const [menuItems, setMenuItems] = useState([]);
  const [tableItems, setTableItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [customerName, setCustomerName] = useState('');
  const [selectedTable, setSelectedTable] = useState('');

  const token = localStorage.getItem("token");
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  useEffect(() => {
    // Fetch menu and table data
    const fetchMenuAndTable = async () => {
      try {
        const menuResponse = await axios.get('http://localhost:8000/menu');
        setMenuItems(menuResponse.data.data);

        const tableResponse = await axios.get('http://localhost:8000/meja');
        setTableItems(tableResponse.data.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchMenuAndTable();
  }, []);

  const handleAddOrder = (menuItem) => {
    const existingOrder = orders.find(order => order.id_menu === menuItem.id_menu);
    if (existingOrder) {
      existingOrder.quantity += 1; // Increase quantity if the item already exists
    } else {
      setOrders([...orders, { ...menuItem, quantity: 1 }]); // Add new order item
    }
    calculateTotal();
  };

  const handleRemoveOrder = (menuItem) => {
    const existingOrder = orders.find(order => order.id_menu === menuItem.id_menu);
    if (existingOrder && existingOrder.quantity > 1) {
      existingOrder.quantity -= 1; // Decrease quantity if greater than 1
    } else {
      setOrders(orders.filter(order => order.id_menu !== menuItem.id_menu)); // Remove item if quantity is 1
    }
    calculateTotal();
  };

  const calculateTotal = () => {
    const sum = orders.reduce((acc, order) => acc + (order.harga * order.quantity), 0);
    setTotal(sum);
  };

  const handleSubmit = async () => {
    if (!customerName || !selectedTable) {
      alert("Please provide a customer name and select a table.");
      return;
    }

    const orderData = {
      nama_pelanggan: customerName,
      id_meja: selectedTable,
      total_harga: total,
      orders: orders.map(order => ({
        id_menu: order.id_menu,
        quantity: order.quantity,
      })),
    };

    try {
      const response = await axios.post('http://localhost:8000/transaksi', orderData, config);
      console.log("Order submitted:", response.data);
      // Reset form after submission
      setOrders([]);
      setTotal(0);
      setCustomerName('');
      setSelectedTable('');
    } catch (error) {
      console.error("Error submitting order:", error);
    }
  };

  return (
    <div>
      <h1>Cute Order Form</h1>
      
      <div>
        <h2>Customer Name</h2>
        <input 
          type="text" 
          value={customerName} 
          onChange={(e) => setCustomerName(e.target.value)} 
          placeholder="Enter customer name" 
          required 
        />
      </div>

      <div>
        <select value={selectedTable} onChange={(e) => setSelectedTable(e.target.value)} required>
          <option value="">Select a table</option>
          {tableItems.map((item) => (
            <option key={item.id_meja} value={item.id_meja}>
              Table {item.id_meja}
            </option>
          ))}
        </select>
      </div>

      <div>
        <h2>Select Menu</h2>
        <select onChange={(e) => handleAddOrder(menuItems[e.target.value])}>
          <option value="">Select a menu</option>
          {menuItems.map((item, index) => (
            <option key={item.id_menu} value={index}>
              {item.nama_menu} - {item.harga}
            </option>
          ))}
        </select>
      </div>

      <div>
        <h2>Order List</h2>
        {orders.map(order => (
          <div key={order.id_menu}>
            <span>{order.nama_menu} - {order.quantity} = {order.harga * order.quantity}</span>
            <button onClick={() => handleRemoveOrder(order)}>
              <Minus />
            </button>
            <button onClick={() => handleAddOrder(order)}>
              <Plus />
            </button>
          </div>
        ))}
        <h3>Total: {total}</h3>
      </div>

      <button onClick={handleSubmit}>Submit Order</button>
    </div>
  );
}
