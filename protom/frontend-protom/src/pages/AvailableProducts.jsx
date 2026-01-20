import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext'; // Import useAuth
import AdminLayout from '../components/AdminLayout'; // Import AdminLayout

const AvailableProducts = () => {
    const { api } = useAuth(); // Gunakan hook useAuth
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                // Hapus pengambilan token manual, karena 'api' sudah dikonfigurasi
                const response = await api.get('/products');
                
                setProducts(response.data.data);
            } catch (err) {
                setError('Gagal memuat data produk. Pastikan Anda sudah login dan coba lagi nanti.');
                console.error("Error fetching products:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [api]); // Tambahkan api sebagai dependensi

    if (loading) {
        return (
            <AdminLayout title="Produk Tersedia" subtitle="Memuat data...">
                <div className="text-center p-8">Memuat data produk...</div>
            </AdminLayout>
        );
    }

    if (error) {
        return (
            <AdminLayout title="Error" subtitle="Terjadi kesalahan">
                <div className="text-center p-8 text-red-600 bg-red-100 border border-red-400 rounded-md">{error}</div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title="Produk Tersedia" subtitle="Daftar semua produk yang siap untuk dijual">
            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <table className="min-w-full leading-normal">
                    <thead>
                        <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
                            <th className="py-3 px-6 text-left">Nama Produk</th>
                            <th className="py-3 px-6 text-left">Kategori</th>
                            <th className="py-3 px-6 text-center">Stok Tersedia</th>
                        </tr>
                    </thead>
                    <tbody className="text-gray-600 text-sm font-light">
                        {products.length > 0 ? (
                            products.map(product => (
                                <tr key={product.id} className="border-b border-gray-200 hover:bg-gray-100">
                                    <td className="py-3 px-6 text-left whitespace-nowrap">
                                        <div className="flex items-center">
                                            <span className="font-medium">{product.name}</span>
                                        </div>
                                    </td>
                                    <td className="py-3 px-6 text-left">
                                        <span>{product.category?.name || 'Tidak ada kategori'}</span>
                                    </td>
                                    <td className="py-3 px-6 text-center">
                                        <span 
                                            className={`py-1 px-3 rounded-full text-xs font-semibold ${
                                                product.stock > 10 ? 'bg-green-200 text-green-700' : 
                                                product.stock > 0 ? 'bg-yellow-200 text-yellow-700' : 
                                                'bg-red-200 text-red-700'
                                            }`}
                                        >
                                            {product.stock}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="3" className="text-center py-6">
                                    Tidak ada produk yang tersedia saat ini.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
};

export default AvailableProducts;
