import { useEffect, useState } from "react";
import Footer from "../module/footer";
import { Search, SlidersHorizontal, Radar, X } from "lucide-react";

import ServicesCard from "../components/ServicesCard";
import ServicesCardMini from "../components/ServicesCardMini";
import type { Service, ServiceList } from "../types";
import axios from "axios";
import { API } from "../hooks/getApi";


const Services = () => {
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [allServices, setAllServices] = useState<ServiceList[]>([]);
    const [filtered, setFiltered] = useState<ServiceList[]>([]);
    const [isMobile, setIsMobile] = useState(false);
    const [showFilter, setShowFilter] = useState(false);
    const [filters, setFilters] = useState({
        rating: 0,
        sortBy: 'name',
        category: 'all'
    });

    // Categories state
    const [categories, setCategories] = useState<{id: number, name: string, slug: string}[]>([]);

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(6); // 6 items per page

    useEffect(() => {
        
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        
        checkMobile();
        window.addEventListener('resize', checkMobile);
        
        const results = applyFilters();
        setFiltered(results);
        
        return () => {
            window.removeEventListener('resize', checkMobile);
        };
    }, []);

    useEffect(() => {
        const fetchService = async () => {
            try {
                const res = await axios.get(`${API}/api/service/`);
                console.log(res.data.data);

                setAllServices(res.data.data);
                setFiltered(res.data.data);

                // Extract unique categories from services
                const uniqueCategories = res.data.data.reduce((acc: any[], service: ServiceList) => {
                    if (service.category && service.category.name) {
                        const exists = acc.find(cat => cat.id === service.category.id);
                        if (!exists) {
                            acc.push(service.category);
                        }
                    }
                    return acc;
                }, []);

                setCategories(uniqueCategories);
            } catch (error) {
                console.error('Error fetching services:', error);
            }
        };
        fetchService();

    }, []);

    const applyFilters = (searchValue: string = search) => {
        let results = [...allServices];

        // Apply search filter
        if (searchValue.trim() !== "") {
            results = results.filter(item =>
                item.name.toLowerCase().includes(searchValue.toLowerCase()) ||
                (item.description && item.description.toLowerCase().includes(searchValue.toLowerCase())) ||
                (item.address && item.address.toLowerCase().includes(searchValue.toLowerCase())) ||
                (item.category && item.category.name && item.category.name.toLowerCase().includes(searchValue.toLowerCase()))
            );
        }

        // Apply category filter
        if (filters.category !== 'all') {
            results = results.filter(item => item.category && item.category.slug === filters.category);
        }

        // Apply rating filter
        if (filters.rating > 0) {
            results = results.filter(item => item.average_rating >= filters.rating);
        }

        // Apply sorting
        results.sort((a, b) => {
            switch (filters.sortBy) {
                case 'rating':
                    return b.average_rating - a.average_rating;
                case 'comments':
                    return b.review_count - a.review_count;
                case 'name':
                default:
                    return a.name.localeCompare(b.name);
            }
        });

        return results;
    };

    // Pagination calculations
    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentItems = filtered.slice(startIndex, endIndex);

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    const handlePrevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleSearch = (e: any) => {
        const searchValue = e.target.value;
        setSearch(searchValue);
        setLoading(true);
        setCurrentPage(1); // Reset to first page when searching

        const results = applyFilters(searchValue);
        setFiltered(results);

        setTimeout(() => setLoading(false), 300);
    };

    const handleFilterChange = (newFilters: any) => {
        setFilters(newFilters);
        setCurrentPage(1); // Reset to first page when filtering
        const results = applyFilters();
        setFiltered(results);
    };

    const clearSearch = () => {
        setSearch("");
        setCurrentPage(1); // Reset to first page when clearing search
        const results = applyFilters("");
        setFiltered(results);
    };

    return (
        <div className="min-h-screen bg-[#efefef] pb-1 relative">
            <div className="p-4">
                {/* Search Bar with Icons */}
                <div className="relative mb-4">
                    <div className="flex items-center bg-white rounded-[20px] border border-gray-200 shadow-sm">
                        {/* Search Icon */}
                        <Search className="absolute left-4 text-gray-500 z-10" size={18} />
                        
                        {/* Search Input */}
                        <input
                            onChange={handleSearch}
                            value={search}
                            type="text"
                            className="w-full p-3 pl-12 pr-20 md:pr-24 bg-white rounded-[20px] border-0 outline-none text-sm"
                            placeholder="Qidirish..."
                        />
                        
                        {/* Clear Button */}
                        {search && (
                            <button
                                onClick={clearSearch}
                                className="absolute right-16 md:right-20 text-gray-400 hover:text-gray-600 transition-colors z-10"
                            >
                                <X size={16} />
                            </button>
                        )}
                        
                        {/* Filter Icon - Mobile */}
                        <button
                            onClick={() => setShowFilter(!showFilter)}
                            className="absolute right-12 md:hidden text-gray-500 hover:text-gray-700 transition-colors z-10"
                        >
                            <SlidersHorizontal size={18} />
                        </button>
                        
                        {/* Nearest Service Icon */}
                        <button className="absolute right-3 text-red-600 hover:text-red-700 transition-colors z-10">
                            <Radar size={18} />
                        </button>
                    </div>
                    
                    {/* Desktop Filter and Nearest Service Buttons */}
                    <div className="hidden md:flex gap-3 mt-3">
                        <button
                            onClick={() => setShowFilter(!showFilter)}
                            className="flex items-center gap-2 px-4 py-2 border border-gray-300 bg-white rounded-lg hover:bg-gray-50 transition-colors text-sm"
                        >
                            <SlidersHorizontal size={16} />
                            Filterlash
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2 border border-red-300 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm">
                            <Radar size={16} />
                            Eng yaqin servis
                        </button>
                    </div>
                </div>

                {/* Filter Modal */}
                {showFilter && (
                    <div className="absolute top-20 left-4 right-4 bg-white rounded-xl shadow-lg border border-gray-200 z-20 p-4 max-w-lg mx-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-semibold text-lg">Filterlash</h3>
                            <button
                                onClick={() => setShowFilter(false)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            {/* Category Filter */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Xizmat turi
                                </label>
                                <select
                                    value={filters.category}
                                    onChange={(e) => handleFilterChange({...filters, category: e.target.value})}
                                    className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                                >
                                    <option value="all">Barcha turlar</option>
                                    {categories.map((category) => (
                                        <option key={category.id} value={category.slug}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Rating Filter */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Minimal reyting
                                </label>
                                <select
                                    value={filters.rating}
                                    onChange={(e) => handleFilterChange({...filters, rating: parseFloat(e.target.value)})}
                                    className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                                >
                                    <option value={0}>Barchasi</option>
                                    <option value={4.5}>4.5+ yulduz</option>
                                    <option value={4}>4+ yulduz</option>
                                    <option value={3.5}>3.5+ yulduz</option>
                                    <option value={3}>3+ yulduz</option>
                                </select>
                            </div>

                            {/* Sort By Filter */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Saralash
                                </label>
                                <select
                                    value={filters.sortBy}
                                    onChange={(e) => handleFilterChange({...filters, sortBy: e.target.value})}
                                    className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                                >
                                    <option value="name">Nom bo'yicha</option>
                                    <option value="rating">Reyting bo'yicha</option>
                                    <option value="comments">Sharhlar soni bo'yicha</option>
                                </select>
                            </div>

                            {/* Reset Button */}
                            <button
                                onClick={() => {
                                    const resetFilters = { rating: 0, sortBy: 'name', category: 'all' };
                                    handleFilterChange(resetFilters);
                                }}
                                className="w-full py-2 px-4 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                            >
                                Filterni tozalash
                            </button>
                        </div>
                    </div>
                )}

                {/* Category Filter Chips */}
                {categories.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4 px-2">
                        <button
                            onClick={() => handleFilterChange({...filters, category: 'all'})}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                                filters.category === 'all'
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                            }`}
                        >
                            Barchasi
                        </button>
                        {categories.map((category) => (
                            <button
                                key={category.id}
                                onClick={() => handleFilterChange({...filters, category: category.slug})}
                                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                                    filters.category === category.slug
                                        ? 'bg-blue-600 text-white shadow-sm'
                                        : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                                }`}
                            >
                                {category.name}
                            </button>
                        ))}
                    </div>
                )}

                {/* Services List */}
                <div className="bg-[#eee] !space-y-2 p-2 mt-[10px]">
                    {loading ? (
                        <div className="flex justify-center items-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                        </div>
                    ) : filtered.length > 0 ? (
                        <>
                            {currentItems.map((item) => (
                                <div key={item.id}>
                                    {isMobile ? (
                                        <ServicesCardMini key={item.id} item={item} />
                                    ) : (
                                        <ServicesCard key={item.id} item={item} />
                                    )}
                                </div>
                            ))}

                            {/* Pagination Controls */}
                            {totalPages > 1 && (
                                <div className="flex justify-center items-center gap-2 mt-6 mb-4">
                                    {/* Previous Button */}
                                    <button
                                        onClick={handlePrevPage}
                                        disabled={currentPage === 1}
                                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                            currentPage === 1
                                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                                : 'bg-white text-gray-700 hover:bg-gray-50 shadow-sm'
                                        }`}
                                    >
                                        Oldingi
                                    </button>

                                    {/* Page Numbers */}
                                    <div className="flex gap-1">
                                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                                            // Show first page, last page, current page, and pages around current page
                                            if (
                                                page === 1 ||
                                                page === totalPages ||
                                                (page >= currentPage - 1 && page <= currentPage + 1)
                                            ) {
                                                return (
                                                    <button
                                                        key={page}
                                                        onClick={() => handlePageChange(page)}
                                                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                                            currentPage === page
                                                                ? 'bg-blue-600 text-white shadow-sm'
                                                                : 'bg-white text-gray-700 hover:bg-gray-50 shadow-sm'
                                                        }`}
                                                    >
                                                        {page}
                                                    </button>
                                                );
                                            } else if (page === currentPage - 2 || page === currentPage + 2) {
                                                return (
                                                    <span key={page} className="px-2 py-2 text-gray-400">
                                                        ...
                                                    </span>
                                                );
                                            }
                                            return null;
                                        })}
                                    </div>

                                    {/* Next Button */}
                                    <button
                                        onClick={handleNextPage}
                                        disabled={currentPage === totalPages}
                                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                            currentPage === totalPages
                                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                                : 'bg-white text-gray-700 hover:bg-gray-50 shadow-sm'
                                        }`}
                                    >
                                        Keyingi
                                    </button>
                                </div>
                            )}

                            {/* Results Info */}
                            <div className="text-center text-sm text-gray-500 mt-2 mb-4">
                                {filtered.length} tadan {startIndex + 1}-{Math.min(endIndex, filtered.length)} ko'rsatilmoqda
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col justify-center items-center py-8 text-gray-600">
                            <Search size={48} className="mb-4 text-gray-400" />
                            <h2 className="text-lg font-medium">Ma'lumot topilmadi</h2>
                            <p className="text-sm">Qidiruv shartlarini o'zgartiring</p>
                        </div>
                    )}
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default Services;
