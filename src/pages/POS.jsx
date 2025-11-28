import React, { useState } from 'react';
import { Search, ScanLine, Trash2, Plus, Minus, CreditCard, Banknote, Smartphone, Printer, X } from 'lucide-react';
import useStore from '../store/useStore';
import { products } from '../data/products';
import BarcodeScannerComponent from 'react-qr-barcode-scanner';

const POS = () => {
    const { cart, addToCart, removeFromCart, updateQuantity, clearCart } = useStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [isScanning, setIsScanning] = useState(false);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [amountReceived, setAmountReceived] = useState('');

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.id.toString().includes(searchTerm)
    );

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + tax;

    const handleScan = (err, result) => {
        if (result) {
            try {
                const data = JSON.parse(result.text);
                const product = products.find(p => p.id === data.id);
                if (product) {
                    addToCart(product, 'M'); // Default size for scan
                    setIsScanning(false);
                }
            } catch (e) {
                console.error('Invalid QR code');
            }
        }
    };

    const handlePayment = () => {
        alert(`Payment of $${total.toFixed(2)} processed via ${paymentMethod}`);
        clearCart();
        setIsPaymentModalOpen(false);
        setAmountReceived('');
    };

    return (
        <div className="h-[calc(100vh-2rem)] flex flex-col lg:flex-row gap-6">
            {/* Left Side - Products */}
            <div className="flex-1 flex flex-col gap-6 min-w-0">
                <div className="flex gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search products by name or SKU..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                        />
                    </div>
                    <button
                        onClick={() => setIsScanning(!isScanning)}
                        className={`px-4 py-2 rounded-xl border transition-colors flex items-center gap-2 ${isScanning
                                ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400'
                                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                            }`}
                    >
                        <ScanLine size={20} />
                        {isScanning ? 'Stop Scan' : 'Scan QR'}
                    </button>
                </div>

                {isScanning && (
                    <div className="bg-black rounded-xl overflow-hidden h-64 relative">
                        <BarcodeScannerComponent
                            width={500}
                            height={500}
                            onUpdate={handleScan}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 border-2 border-blue-500/50 m-12 rounded-lg animate-pulse pointer-events-none"></div>
                    </div>
                )}

                <div className="flex-1 overflow-y-auto grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 content-start">
                    {filteredProducts.map((product) => (
                        <button
                            key={product.id}
                            onClick={() => addToCart(product, 'M')}
                            className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-all text-left group"
                        >
                            <div className="aspect-square bg-gray-100 dark:bg-gray-700 rounded-lg mb-3 overflow-hidden">
                                <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                            </div>
                            <h3 className="font-medium text-gray-900 dark:text-white truncate">{product.name}</h3>
                            <p className="text-blue-600 dark:text-blue-400 font-bold mt-1">${product.price}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Right Side - Cart */}
            <div className="w-full lg:w-96 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col h-full transition-colors duration-200">
                <div className="p-6 border-b border-gray-100 dark:border-gray-700">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white">Current Order</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Order #12345</p>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
                            <ScanLine size={48} className="mb-4 opacity-50" />
                            <p>Cart is empty</p>
                            <p className="text-sm">Scan items or select from list</p>
                        </div>
                    ) : (
                        cart.map((item) => (
                            <div key={`${item.id}-${item.size}`} className="flex gap-4">
                                <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover bg-gray-100 dark:bg-gray-700" />
                                <div className="flex-1">
                                    <h4 className="font-medium text-gray-900 dark:text-white line-clamp-1">{item.name}</h4>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Size: {item.size}</p>
                                    <div className="flex items-center justify-between mt-2">
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => updateQuantity(item.id, item.size, Math.max(1, item.quantity - 1))}
                                                className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
                                            >
                                                <Minus size={14} />
                                            </button>
                                            <span className="text-sm font-medium text-gray-900 dark:text-white w-4 text-center">{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(item.id, item.size, item.quantity + 1)}
                                                className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
                                            >
                                                <Plus size={14} />
                                            </button>
                                        </div>
                                        <span className="font-medium text-gray-900 dark:text-white">${(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => removeFromCart(item.id, item.size)}
                                    className="text-gray-400 hover:text-red-500 self-start p-1"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-6 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-100 dark:border-gray-700 space-y-4">
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between text-gray-600 dark:text-gray-400">
                            <span>Subtotal</span>
                            <span>${subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-600 dark:text-gray-400">
                            <span>Tax (10%)</span>
                            <span>${tax.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white pt-2 border-t border-gray-200 dark:border-gray-700">
                            <span>Total</span>
                            <span>${total.toFixed(2)}</span>
                        </div>
                    </div>

                    <button
                        onClick={() => setIsPaymentModalOpen(true)}
                        disabled={cart.length === 0}
                        className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-blue-600/20"
                    >
                        Pay Now
                    </button>
                </div>
            </div>

            {/* Payment Modal */}
            {isPaymentModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transition-colors duration-200">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white">Payment</h3>
                            <button onClick={() => setIsPaymentModalOpen(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            <div className="text-center">
                                <p className="text-sm text-gray-500 dark:text-gray-400">Total Amount</p>
                                <p className="text-4xl font-bold text-gray-900 dark:text-white mt-2">${total.toFixed(2)}</p>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                {[
                                    { id: 'cash', label: 'Cash', icon: Banknote },
                                    { id: 'card', label: 'Card', icon: CreditCard },
                                    { id: 'online', label: 'Online', icon: Smartphone },
                                ].map((method) => {
                                    const Icon = method.icon;
                                    return (
                                        <button
                                            key={method.id}
                                            onClick={() => setPaymentMethod(method.id)}
                                            className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${paymentMethod === method.id
                                                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                                                    : 'border-gray-100 dark:border-gray-700 hover:border-gray-200 dark:hover:border-gray-600 text-gray-600 dark:text-gray-400'
                                                }`}
                                        >
                                            <Icon size={24} />
                                            <span className="text-sm font-medium">{method.label}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            {paymentMethod === 'cash' && (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Amount Received</label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                                            <input
                                                type="number"
                                                value={amountReceived}
                                                onChange={(e) => setAmountReceived(e.target.value)}
                                                className="w-full pl-8 pr-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none text-lg"
                                                placeholder="0.00"
                                            />
                                        </div>
                                    </div>
                                    {Number(amountReceived) >= total && (
                                        <div className="flex justify-between items-center p-4 bg-green-50 dark:bg-green-900/20 rounded-xl text-green-700 dark:text-green-400">
                                            <span className="font-medium">Change to Return</span>
                                            <span className="text-xl font-bold">${(Number(amountReceived) - total).toFixed(2)}</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="p-6 border-t border-gray-100 dark:border-gray-700 flex gap-3">
                            <button
                                onClick={() => setIsPaymentModalOpen(false)}
                                className="flex-1 py-3 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handlePayment}
                                className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2"
                            >
                                <Printer size={20} />
                                Complete Order
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default POS;
