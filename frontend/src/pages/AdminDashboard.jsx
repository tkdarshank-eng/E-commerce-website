import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ClipboardList, Plus, Trash2, Edit2, Check, X, ArrowUpRight, Users, BarChart3, Upload } from "lucide-react";
import { Link } from "react-router-dom";

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("analytics"); // analytics, products, orders, users

  // Products manager states
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);

  // Editing form states
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editBrand, setEditBrand] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editCountInStock, setEditCountInStock] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editSuccess, setEditSuccess] = useState("");
  const [editError, setEditError] = useState("");
  const [uploading, setUploading] = useState(false);

  // Orders monitor states
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  // Users manager states
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState("");

  const fetchProducts = async () => {
    try {
      setProductsLoading(true);
      const response = await fetch("/api/products");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load products");
      }

      setProducts(data);
      setProductsLoading(false);
    } catch (err) {
      setProductsError(err.message);
      setProductsLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);
      const response = await fetch("/api/orders", {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load orders");
      }

      setOrders(data);
      setOrdersLoading(false);
    } catch (err) {
      setOrdersError(err.message);
      setOrdersLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setUsersLoading(true);
      const response = await fetch("/api/users", {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load users");
      }

      setUsers(data);
      setUsersLoading(false);
    } catch (err) {
      setUsersError(err.message);
      setUsersLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const response = await fetch(`/api/users/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete user");
      }

      fetchUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  const uploadFileHandler = async (e) => {
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append("image", file);
    setUploading(true);
    setEditError("");

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
        body: formData,
      });

      const data = await res.text();

      if (!res.ok) {
        throw new Error(data || "Image upload failed");
      }

      setEditImage(data);
      setUploading(false);
    } catch (err) {
      setEditError(err.message || "Failed to upload image");
      setUploading(false);
    }
  };

  useEffect(() => {
    if (user && user.isAdmin) {
      fetchProducts();
      fetchOrders();
      fetchUsers();
    }
  }, [user]);

  // Products actions
  const handleCreateProduct = async () => {
    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create sample product");
      }

      fetchProducts();
      handleSelectEditProduct(data);
    } catch (err) {
      setProductsError(err.message);
    }
  };

  const handleSelectEditProduct = (prod) => {
    setEditingProduct(prod);
    setEditName(prod.name);
    setEditPrice(prod.price);
    setEditCategory(prod.category);
    setEditBrand(prod.brand);
    setEditImage(prod.image);
    setEditCountInStock(prod.countInStock);
    setEditDescription(prod.description);
    setEditSuccess("");
    setEditError("");
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      setEditSuccess("");
      setEditError("");

      const body = {
        name: editName,
        price: Number(editPrice),
        category: editCategory,
        brand: editBrand,
        image: editImage,
        countInStock: Number(editCountInStock),
        description: editDescription,
      };

      const response = await fetch(`/api/products/${editingProduct._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update product");
      }

      setEditSuccess("Product updated successfully!");
      setEditingProduct(null);
      fetchProducts();
    } catch (err) {
      setEditError(err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete product");
      }

      fetchProducts();
      if (editingProduct && editingProduct._id === id) {
        setEditingProduct(null);
      }
    } catch (err) {
      setProductsError(err.message);
    }
  };

  // Orders status action
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to update status");
      }

      fetchOrders();
    } catch (err) {
      alert(err.message);
    }
  };

  if (!user || !user.isAdmin) {
    return (
      <div className="main-container">
        <div className="alert alert-danger" style={{ textAlign: "center" }}>
          Access Denied. Administrator rights are required.
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard-page">
      <h1 style={{ marginBottom: "24px" }}>Admin Portal</h1>

      {/* Tabs */}
      <div className="dashboard-tabs">
        <button
          className={`tab-btn ${activeTab === "analytics" ? "active" : ""}`}
          onClick={() => setActiveTab("analytics")}
        >
          Executive Summary
        </button>
        <button
          className={`tab-btn ${activeTab === "products" ? "active" : ""}`}
          onClick={() => setActiveTab("products")}
        >
          Store Catalog Manager
        </button>
        <button
          className={`tab-btn ${activeTab === "orders" ? "active" : ""}`}
          onClick={() => setActiveTab("orders")}
        >
          Customer Orders Monitor
        </button>
        <button
          className={`tab-btn ${activeTab === "users" ? "active" : ""}`}
          onClick={() => setActiveTab("users")}
        >
          Accounts Directory
        </button>
      </div>

      {/* ANALYTICS TAB */}
      {activeTab === "analytics" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "24px", marginBottom: "40px" }}>
            <div className="cart-summary-card" style={{ padding: "20px", display: "flex", alignItems: "center", gap: "16px", background: "linear-gradient(135deg, var(--primary-light), rgba(170, 59, 255, 0.02))" }}>
              <BarChart3 size={32} style={{ color: "var(--primary)" }} />
              <div>
                <div style={{ fontSize: "14px", color: "var(--text-muted)", fontWeight: "500" }}>Total Sales</div>
                <div style={{ fontSize: "24px", fontWeight: "700", color: "var(--text-bold)" }}>
                  Rs. {orders.filter(o => o.isPaid).reduce((acc, o) => acc + o.totalPrice, 0).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="cart-summary-card" style={{ padding: "20px", display: "flex", alignItems: "center", gap: "16px" }}>
              <ClipboardList size={32} style={{ color: "var(--primary)" }} />
              <div>
                <div style={{ fontSize: "14px", color: "var(--text-muted)", fontWeight: "500" }}>Total Orders</div>
                <div style={{ fontSize: "24px", fontWeight: "700", color: "var(--text-bold)" }}>{orders.length}</div>
              </div>
            </div>

            <div className="cart-summary-card" style={{ padding: "20px", display: "flex", alignItems: "center", gap: "16px" }}>
              <Users size={32} style={{ color: "var(--primary)" }} />
              <div>
                <div style={{ fontSize: "14px", color: "var(--text-muted)", fontWeight: "500" }}>Total Customers</div>
                <div style={{ fontSize: "24px", fontWeight: "700", color: "var(--text-bold)" }}>{users.length}</div>
              </div>
            </div>

            <div className="cart-summary-card" style={{ padding: "20px", display: "flex", alignItems: "center", gap: "16px" }}>
              <Plus size={32} style={{ color: "var(--error)" }} />
              <div>
                <div style={{ fontSize: "14px", color: "var(--text-muted)", fontWeight: "500" }}>Out of Stock</div>
                <div style={{ fontSize: "24px", fontWeight: "700", color: "var(--text-bold)" }}>
                  {products.filter(p => p.countInStock === 0).length}
                </div>
              </div>
            </div>
          </div>

          <div className="cart-items-card">
            <h2 style={{ marginBottom: "20px" }}>Recent Sales Activity</h2>
            {orders.slice(0, 5).length === 0 ? (
              <div className="alert" style={{ backgroundColor: "var(--bg-card)", border: "1px dashed var(--border)", textAlign: "center", padding: "20px", color: "var(--text-muted)" }}>
                No sales transactions recorded yet.
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 5).map(o => (
                      <tr key={o._id}>
                        <td>#{o._id.substring(18)}</td>
                        <td>{o.user ? o.user.name : "Guest"}</td>
                        <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                        <td>Rs. {o.totalPrice.toFixed(2)}</td>
                        <td style={{ fontWeight: "700" }}>{o.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PRODUCTS TAB */}
      {activeTab === "products" && (
        <div className="cart-wrapper" style={{ gridTemplateColumns: editingProduct ? "2fr 1fr" : "1fr" }}>
          {/* Products List Table */}
          <div className="cart-items-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2>Products List</h2>
              <button onClick={handleCreateProduct} className="btn" style={{ padding: "8px 16px", borderRadius: "10px", gap: "6px" }}>
                <Plus size={16} /> Add Product
              </button>
            </div>

            {productsLoading ? (
              <div className="loading-spinner-container" style={{ minHeight: "150px" }}>
                <div className="spinner"></div>
              </div>
            ) : productsError ? (
              <div className="alert alert-danger">{productsError}</div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p._id}>
                        <td>
                          <img src={p.image} alt={p.name} style={{ width: "40px", height: "40px", objectFit: "cover", borderRadius: "8px" }} />
                        </td>
                        <td style={{ fontWeight: "500", maxWidth: "250px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {p.name}
                        </td>
                        <td>{p.category}</td>
                        <td>Rs. {p.price.toFixed(2)}</td>
                        <td>{p.countInStock}</td>
                        <td>
                          <div style={{ display: "flex", gap: "8px" }}>
                            <button
                              onClick={() => handleSelectEditProduct(p)}
                              className="btn-icon"
                              style={{ width: "32px", height: "32px", borderRadius: "8px" }}
                              title="Edit product"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p._id)}
                              className="btn-icon btn-danger"
                              style={{ width: "32px", height: "32px", borderRadius: "8px", color: "white" }}
                              title="Delete product"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Inline Edit Form Sidebar */}
          {editingProduct && (
            <div className="cart-summary-card" style={{ width: "100%", height: "fit-content" }}>
              <h2 style={{ marginBottom: "20px" }}>Edit Product</h2>
              <form onSubmit={handleEditSubmit} className="form-card-auth">
                {editError && <div className="alert alert-danger">{editError}</div>}
                {editSuccess && <div className="alert alert-success">{editSuccess}</div>}

                <div className="form-group">
                  <label htmlFor="edit-name">Product Name</label>
                  <input
                    id="edit-name"
                    type="text"
                    className="form-control"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div className="form-group">
                    <label htmlFor="edit-price">Price (Rs.)</label>
                    <input
                      id="edit-price"
                      type="number"
                      step="0.01"
                      className="form-control"
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="edit-stock">In Stock</label>
                    <input
                      id="edit-stock"
                      type="number"
                      className="form-control"
                      value={editCountInStock}
                      onChange={(e) => setEditCountInStock(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div className="form-group">
                    <label htmlFor="edit-category">Category</label>
                    <input
                      id="edit-category"
                      type="text"
                      className="form-control"
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="edit-brand">Brand</label>
                    <input
                      id="edit-brand"
                      type="text"
                      className="form-control"
                      value={editBrand}
                      onChange={(e) => setEditBrand(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-image">Image URL</label>
                  <input
                    id="edit-image"
                    type="text"
                    className="form-control"
                    value={editImage}
                    onChange={(e) => setEditImage(e.target.value)}
                  />
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "8px" }}>
                    <label
                      htmlFor="image-upload"
                      className="btn btn-secondary"
                      style={{
                        padding: "8px 16px",
                        fontSize: "13px",
                        borderRadius: "10px",
                        cursor: "pointer",
                        gap: "6px",
                        width: "100%",
                      }}
                    >
                      <Upload size={14} /> {uploading ? "Uploading..." : "Upload Local Image"}
                    </label>
                    <input
                      id="image-upload"
                      type="file"
                      style={{ display: "none" }}
                      onChange={uploadFileHandler}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-desc">Description</label>
                  <textarea
                    id="edit-desc"
                    rows="4"
                    className="form-control"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                  />
                </div>

                <div style={{ display: "flex", gap: "10px" }}>
                  <button type="submit" className="btn" style={{ flex: 1 }}>
                    Save Product
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ORDERS TAB */}
      {activeTab === "orders" && (
        <div className="cart-items-card">
          <h2>Customer Orders</h2>

          {ordersLoading ? (
            <div className="loading-spinner-container" style={{ minHeight: "150px" }}>
              <div className="spinner"></div>
            </div>
          ) : ordersError ? (
            <div className="alert alert-danger">{ordersError}</div>
          ) : orders.length === 0 ? (
            <div className="alert" style={{ backgroundColor: "var(--bg-card)", border: "1px dashed var(--border)", textAlign: "center", padding: "40px" }}>
              No client orders found in the database.
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer Name</th>
                    <th>Date</th>
                    <th>Total Price</th>
                    <th>Paid</th>
                    <th>Tracking Status</th>
                    <th>Update Status</th>
                    <th>Link</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o._id}>
                      <td>#{o._id.substring(18)}</td>
                      <td>{o.user ? o.user.name : "Guest User"}</td>
                      <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                      <td>Rs. {o.totalPrice.toFixed(2)}</td>
                      <td>
                        {o.isPaid ? (
                          <span style={{ color: "var(--success)", display: "flex", alignItems: "center", gap: "4px", fontWeight: "600" }}>
                            <Check size={16} /> Paid
                          </span>
                        ) : (
                          <span style={{ color: "var(--error)", display: "flex", alignItems: "center", gap: "4px", fontWeight: "600" }}>
                            <X size={16} /> Unpaid
                          </span>
                        )}
                      </td>
                      <td style={{ fontWeight: "700" }}>{o.status}</td>
                      <td>
                        <select
                          className="sort-select"
                          value={o.status}
                          style={{ padding: "4px 8px", borderRadius: "8px", fontSize: "13px" }}
                          onChange={(e) => handleStatusChange(o._id, e.target.value)}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Paid">Paid</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </td>
                      <td>
                        <Link to={`/order/${o._id}`} className="btn-icon" style={{ width: "32px", height: "32px", borderRadius: "8px" }}>
                          <ArrowUpRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === "users" && (
        <div className="cart-items-card">
          <h2>Accounts Registry</h2>
          {usersLoading ? (
            <div className="loading-spinner-container" style={{ minHeight: "150px" }}>
              <div className="spinner"></div>
            </div>
          ) : usersError ? (
            <div className="alert alert-danger">{usersError}</div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Name</th>
                    <th>Email Address</th>
                    <th>Admin Privileges</th>
                    <th>Created Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>#{u._id.substring(18)}</td>
                      <td style={{ fontWeight: "600" }}>{u.name}</td>
                      <td>{u.email}</td>
                      <td>
                        {u.isAdmin ? (
                          <span style={{ color: "var(--primary)", fontWeight: "600", display: "flex", alignItems: "center", gap: "4px" }}>
                            <Check size={16} /> Yes
                          </span>
                        ) : (
                          <span style={{ color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                            <X size={16} /> No
                          </span>
                        )}
                      </td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="btn-icon btn-danger"
                          style={{ width: "32px", height: "32px", borderRadius: "8px", color: "white" }}
                          disabled={u.isAdmin}
                          title={u.isAdmin ? "Cannot delete admin users" : "Delete User account"}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
