import {
    User,
    Phone,
    Settings,
    Bell,
    Heart,
    History,
    HelpCircle,
    LogOut,
    Edit,
    Calendar,
    MessageSquare,
    Shield,
    Crown,
    Car,
    Eye,
    EyeOff,
    X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useCookies } from "react-cookie";
import Footer from "../module/footer";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API } from "../hooks/getApi";
import toast from "react-hot-toast";

interface UserType {
    id: number;
    full_name: string;
    phone: string;
    image: string;
    created_at: string;
    update_at: string;
    is_superuser: boolean;
}

const Profile = () => {
    // Mock user data - in real app, this would come from API/context
    const [user, setUser] = useState<UserType>({
        id: 1,
        full_name: "Ismoil Ismoilov",
        phone: "+998 88 713 41 44",
        image: "https://static.vecteezy.com/system/resources/previews/005/544/718/non_2x/profile-icon-design-free-vector.jpg",
        created_at: "2023-01-15T10:00:00.000Z",
        update_at: "2025-09-15T10:00:19.241Z",
        is_superuser: false,
    });

    const [cookies, setCookie, removeCookie] = useCookies(["token", "refresh"]);
    const navigate = useNavigate();
    const [isSettingsOpen, __setIsSettingOpen] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editData, setEditData] = useState({
        full_name: user.full_name,
        phone: user.phone,
    });
    const [editableFields, setEditableFields] = useState({
        full_name: false,
        phone: false,
    });

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.getFullYear() + " yil";
    };

    const handleLogoutClick = () => {
        setShowLogoutModal(true);
    };

    const handleLogoutConfirm = () => {
        removeCookie("token");
        navigate("/profile");
        setShowLogoutModal(false);
    };

    const handleLogoutCancel = () => {
        setShowLogoutModal(false);
    };

    const handleUpdate = () => {
        // const updateUser = async() => {
        //   // const res = await axios.patch(`${API}/api/userx/${menubar.id}`)
        // }
        setEditableFields({ full_name: false, phone: false });
        setShowEditModal(false);
    };

    const handleEditCancel = () => {
        // Reset to original values
        setEditData({
            full_name: user.full_name,
            phone: user.phone,
        });
        setEditableFields({ full_name: false, phone: false });
        setShowEditModal(false);
    };

    const toggleEditField = (field: "full_name" | "phone") => {
        setEditableFields((prev) => ({
            ...prev,
            [field]: !prev[field],
        }));
    };
    const [phone, setPhone] = useState("+998 ");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({
        phone: "",
        password: "",
    });
    const hasChanges =
        editData.full_name !== user.full_name || editData.phone !== user.phone;

    const formatPhoneNumber = (value: string) => {
        const digits = value.replace(/\D/g, "");
        if (digits.length <= 3) return "+998 ";
        if (digits.length <= 5) return `+998 ${digits.slice(3)}`;
        if (digits.length <= 8)
            return `+998 ${digits.slice(3, 5)} ${digits.slice(5)}`;
        if (digits.length <= 12) {
            return `+998 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(
                8,
                10
            )} ${digits.slice(10, 12)}`;
        }
        // Limit to 12 digits total (998 + 9 digits)
        return `+998 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(
            8,
            10
        )} ${digits.slice(10, 12)}`;
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value.length < 5) {
            setPhone("+998 ");
            return;
        }
        const formatted = formatPhoneNumber(value);
        setPhone(formatted);

        if (errors.phone) {
            setErrors((prev) => ({ ...prev, phone: "" }));
        }
    };

    const validateForm = () => {
        const newErrors = { phone: "", password: "" };
        let isValid = true;

        if (phone.replace(/\D/g, "").length !== 12) {
            newErrors.phone = "Telefon raqam to'liq kiritilishi kerak";
            isValid = false;
        }

        // if (password.length < 6) {
        //     newErrors.password =
        //         "Parol kamida 6 ta belgidan iborat bo'lishi kerak";
        //     isValid = false;
        // }

        setErrors(newErrors);
        return isValid;
    };

    useEffect(() => {
        
    },[])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsLoading(true);
        try {
            console.log(phone, password);
            
            const cleanPhone = phone.replace(/\D/g, ''); 
            const res = await axios.post(`${API}/api/userx/login/`, {
                phone: cleanPhone,
                password,
            });
            if (res.status === 200) {
                setCookie("token", res.data.access);
                setCookie("refresh", res.data.refresh);
                toast.success("Tizimga muvaffaqiyatli  kirildi!", {
                    style: {
                        fontSize: "18px",
                        padding: "16px",
                        minWidth: "300px",
                    },
                });
                navigate("/");
            }
        } catch (err) {
            toast.error("Foydalanuvchi topilmadi", {
                    style: {
                        fontSize: "18px",
                        padding: "16px",
                        minWidth: "300px",
                    },
                });
        } finally {
            setIsLoading(false);
        }
    };

    if (!cookies.token) {
        return (
            <div
                style={{ backgroundImage: 'url("/auth-bg.jpg")' }}
                className="bg-cover bg-center min-h-screen"
            >
                <div className="bg-black/50 min-h-screen">
                    <div className="flex p-5 flex-col justify-center min-h-screen items-center">
                        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-[400px] w-full">
                            <h2 className="text-[20px]  font-bold text-center !mb-6 text-gray-800">
                                Tizimga kirish uchun login parolingizni kiriting
                            </h2>
                            <form
                                onSubmit={handleSubmit}
                                className="!space-y-5"
                            >
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Telefon raqamingizni kiriting:
                                    </label>
                                    <div className="relative">
                                        <input
                                            value={phone}
                                            onChange={handlePhoneChange}
                                            className={`w-full px-4 py-3 pr-10 border rounded-lg transition-colors ${
                                                errors.phone
                                                    ? "border-red-500 focus:ring-red-200"
                                                    : "border-gray-300 focus:ring-blue-200"
                                            } focus:ring-2 focus:outline-none`}
                                            type="text"
                                            placeholder="+998 "
                                            maxLength={19}
                                        />
                                        {phone.length > 5 && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setPhone("+998 ");
                                                    setErrors((prev) => ({
                                                        ...prev,
                                                        phone: "",
                                                    }));
                                                }}
                                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                            >
                                                <X size={18} />
                                            </button>
                                        )}
                                    </div>
                                    {errors.phone && (
                                        <p className="text-red-500 text-sm mt-1">
                                            {errors.phone}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Parolni kiriting:
                                    </label>
                                    <div className="relative">
                                        <input
                                            value={password}
                                            onChange={(e) => {
                                                setPassword(e.target.value);
                                                if (errors.password) {
                                                    setErrors((prev) => ({
                                                        ...prev,
                                                        password: "",
                                                    }));
                                                }
                                            }}
                                            className={`w-full px-4 py-3 pr-20 border rounded-lg transition-colors ${
                                                errors.password
                                                    ? "border-red-500 focus:ring-red-200"
                                                    : "border-gray-300 focus:ring-blue-200"
                                            } focus:ring-2 focus:outline-none`}
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            placeholder="Parolni kiriting"
                                        />
                                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex gap-1">
                                            {password.length > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setPassword("");
                                                        setErrors((prev) => ({
                                                            ...prev,
                                                            password: "",
                                                        }));
                                                    }}
                                                    className="text-gray-400 hover:text-gray-600"
                                                >
                                                    <X size={18} />
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowPassword(
                                                        !showPassword
                                                    )
                                                }
                                                className="text-gray-400 hover:text-gray-600"
                                            >
                                                {showPassword ? (
                                                    <EyeOff size={18} />
                                                ) : (
                                                    <Eye size={18} />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                    {errors.password && (
                                        <p className="text-red-500 text-sm mt-1">
                                            {errors.password}
                                        </p>
                                    )}
                                </div>

                                <p className="text-[15px] text-center text-gray-600">
                                    Hisobingiz yo'q bo'lsa{" "}
                                    <a
                                        href="/register"
                                        className="text-blue-600 underline hover:text-blue-800"
                                    >
                                        ro'yxatdan o'ting
                                    </a>
                                </p>

                                <button
                                    // onClick={}
                                    type="submit"
                                    disabled={isLoading}
                                    className={`w-full py-3 rounded-lg font-medium transition-all ${
                                        isLoading
                                            ? "bg-gray-400 cursor-not-allowed"
                                            : "bg-blue-500 hover:bg-blue-600 active:bg-blue-700"
                                    } text-white flex items-center justify-center gap-2`}
                                >
                                    {isLoading ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            Kirish...
                                        </>
                                    ) : (
                                        "Kirish"
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="h-screen  bg-gray-50 overflow-y-auto">
            {/* Header with profile info */}
            <div className="relative">
                <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 h-40"></div>
                <div className="absolute top-24 left-6 right-6">
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                        <div className="flex items-start gap-4">
                            <div className="relative">
                                <img
                                    className="w-20 h-20 rounded-full border-4 border-white shadow-lg object-cover"
                                    src={
                                        user.image ||
                                        "https://static.vecteezy.com/system/resources/previews/005/544/718/non_2x/profile-icon-design-free-vector.jpg"
                                    }
                                    alt="Profile"
                                />
                                <button
                                    onClick={() => setShowEditModal(true)}
                                    className="absolute bottom-0 right-0 bg-blue-600 text-white p-1.5 rounded-full hover:bg-blue-700 transition-colors"
                                >
                                    <Edit size={12} />
                                </button>
                                {user.is_superuser && (
                                    <div className="absolute -top-2 -right-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white p-1 rounded-full shadow-lg">
                                        <Crown size={14} />
                                    </div>
                                )}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2">
                                    <h2 className="text-xl font-bold text-gray-900">
                                        {user.full_name}
                                    </h2>
                                    {user.is_superuser && (
                                        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-2 py-1 rounded-full flex items-center gap-1">
                                            <Crown size={12} />
                                            <span className="text-xs font-medium">
                                                Admin
                                            </span>
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 text-gray-600 mt-1">
                                    <Phone size={16} />
                                    <span className="text-sm">
                                        {user.phone}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-600 mt-1">
                                    <User size={16} />
                                    <span className="text-sm">
                                        ID: #{user.id}
                                    </span>
                                </div>
                                <div className="flex items-center gap-4 mt-3">
                                    <div className="flex items-center gap-1">
                                        <Calendar
                                            size={16}
                                            className="text-green-500"
                                        />
                                        <span className="text-sm">
                                            {formatDate(user.created_at)} dan
                                            a'zo
                                        </span>
                                    </div>
                                    {user.is_superuser && (
                                        <div className="flex items-center gap-1">
                                            <Shield
                                                size={16}
                                                className="text-yellow-500"
                                            />
                                            <span className="text-sm">
                                                Administrator
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="pt-32 px-6 pb-44 space-y-4">
                {/* Account Settings */}
                <div className="bg-white mt-[100px] rounded-2xl shadow-sm p-1">
                    <h3 className="text-lg font-semibold text-gray-900 px-5 py-3"></h3>
                    <div className="space-y-1">
                        <button
                            onClick={() => setShowEditModal(true)}
                            className="w-full border-b-[1px] border-[#ECECEC] flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors"
                        >
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                <User size={20} className="text-blue-600" />
                            </div>
                            <div className="flex-1 text-left">
                                <div className="font-medium text-gray-900">
                                    Shaxsiy ma'lumotlar
                                </div>
                                <div className="text-sm text-gray-500">
                                    Ism, telefon, email
                                </div>
                            </div>
                        </button>

                        <button className="w-full border-b-[1px] border-[#ECECEC] flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                <Car size={20} className="text-green-600" />
                            </div>
                            <div className="flex-1 text-left">
                                <div className="font-medium text-gray-900">
                                    Servis qo'shish
                                </div>
                                <div className="text-sm text-gray-500">
                                    O'zingizni servisingizni dasturga qoshing
                                </div>
                            </div>
                        </button>

                        <button className="w-full flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                                <Bell size={20} className="text-purple-600" />
                            </div>
                            <div className="flex-1 text-left">
                                <div className="font-medium text-gray-900">
                                    Bildirishnomalar
                                </div>
                                <div className="text-sm text-gray-500">
                                    Push va email xabarlar
                                </div>
                            </div>
                        </button>
                    </div>
                </div>

                {/* Activity */}
                <div className="bg-white rounded-2xl shadow-sm p-1">
                    <h3 className="text-lg font-semibold text-gray-900 px-5 py-3">
                        Faoliyat
                    </h3>
                    <div className="space-y-1">
                        <button className="w-full flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                                <Heart size={20} className="text-red-600" />
                            </div>
                            <div className="flex-1 text-left">
                                <div className="font-medium text-gray-900">
                                    Sevimli xizmatlar
                                </div>
                                <div className="text-sm text-gray-500">
                                    Saqlangan xizmatlar ro'yxati
                                </div>
                            </div>
                        </button>

                        <button className="w-full flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                                <History
                                    size={20}
                                    className="text-orange-600"
                                />
                            </div>
                            <div className="flex-1 text-left">
                                <div className="font-medium text-gray-900">
                                    Buyurtmalar tarixi
                                </div>
                                <div className="text-sm text-gray-500">
                                    Oldingi buyurtmalar
                                </div>
                            </div>
                        </button>

                        <button className="w-full flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                            <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                                <MessageSquare
                                    size={20}
                                    className="text-yellow-600"
                                />
                            </div>
                            <div className="flex-1 text-left">
                                <div className="font-medium text-gray-900">
                                    Mening sharhlarim
                                </div>
                                <div className="text-sm text-gray-500">
                                    Qoldirgan sharhlar
                                </div>
                            </div>
                        </button>
                    </div>
                </div>

                {/* Admin Panel - Only for superusers */}
                {user.is_superuser && (
                    <div className="bg-white rounded-2xl shadow-sm p-1 border-l-4 border-yellow-500">
                        <h3 className="text-lg font-semibold text-gray-900 px-5 py-3 flex items-center gap-2">
                            <Crown size={20} className="text-yellow-500" />
                            Administrator Panel
                        </h3>
                        <div className="space-y-1">
                            <button className="w-full flex items-center gap-4 px-5 py-4 hover:bg-yellow-50 transition-colors">
                                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                                    <Settings
                                        size={20}
                                        className="text-yellow-600"
                                    />
                                </div>
                                <div className="flex-1 text-left">
                                    <div className="font-medium text-gray-900">
                                        Tizim boshqaruvi
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        Umumiy sozlamalar va monitoring
                                    </div>
                                </div>
                            </button>

                            <button className="w-full flex items-center gap-4 px-5 py-4 hover:bg-yellow-50 transition-colors">
                                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                                    <User
                                        size={20}
                                        className="text-yellow-600"
                                    />
                                </div>
                                <div className="flex-1 text-left">
                                    <div className="font-medium text-gray-900">
                                        Foydalanuvchilar
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        Barcha foydalanuvchilarni boshqarish
                                    </div>
                                </div>
                            </button>

                            <button className="w-full flex items-center gap-4 px-5 py-4 hover:bg-yellow-50 transition-colors">
                                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                                    <Shield
                                        size={20}
                                        className="text-yellow-600"
                                    />
                                </div>
                                <div className="flex-1 text-left">
                                    <div className="font-medium text-gray-900">
                                        Xizmatlar nazorati
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        Xizmatlarni tasdiqlash va boshqarish
                                    </div>
                                </div>
                            </button>
                        </div>
                    </div>
                )}

                {/* Support */}
                <div className="bg-white rounded-2xl shadow-sm p-1">
                    <h3 className="text-lg font-semibold text-gray-900 px-5 py-3">
                        Yordam
                    </h3>
                    <div className="space-y-1">
                        <button className="w-full flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                            <div className="w-10 h-10 bg-cyan-100 rounded-full flex items-center justify-center">
                                <HelpCircle
                                    size={20}
                                    className="text-cyan-600"
                                />
                            </div>
                            <div className="flex-1 text-left">
                                <div className="font-medium text-gray-900">
                                    Yordam markazi
                                </div>
                                <div className="text-sm text-gray-500">
                                    FAQ va qo'llab-quvvatlash
                                </div>
                            </div>
                        </button>

                        <button className="w-full flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                                <Settings size={20} className="text-gray-600" />
                            </div>
                            <div className="flex-1 text-left">
                                <div className="font-medium text-gray-900">
                                    Umumiy sozlamalar
                                </div>
                                <div className="text-sm text-gray-500">
                                    Til, mavzu va boshqalar
                                </div>
                            </div>
                        </button>
                    </div>
                </div>

                {/* Logout */}
                <div className="bg-white mb-[85px] rounded-2xl shadow-sm p-1">
                    <button
                        onClick={handleLogoutClick}
                        className="w-full flex items-center gap-4 px-5 py-4 hover:bg-red-50 transition-colors text-red-600"
                    >
                        <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                            <LogOut size={20} className="text-red-600" />
                        </div>
                        <div className="flex-1 text-left">
                            <div className="font-medium">Chiqish</div>
                            <div className="text-sm text-red-400">
                                Hisobdan chiqish
                            </div>
                        </div>
                    </button>
                </div>
            </div>

            {/* Logout Confirmation Modal */}
            {showLogoutModal && (
                <div className="fixed inset-0 bg-black/10 backdrop-blur-md backdrop-saturate-150 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full mx-4 p-6">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <LogOut size={24} className="text-red-600" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                Hisobdan chiqish
                            </h3>
                            <p className="text-gray-600 mb-6">
                                Rostdan ham hisobingizdan chiqmoqchimisiz?
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={handleLogoutCancel}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                                >
                                    Bekor qilish
                                </button>
                                <button
                                    onClick={handleLogoutConfirm}
                                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-medium"
                                >
                                    Chiqish
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {isSettingsOpen && (
                <div className="fixed inset-0 bg-black/10 backdrop-blur-md backdrop-saturate-150 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full mx-4 p-6">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <LogOut size={24} className="text-red-600" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                Hisobdan chiqish
                            </h3>
                            <p className="text-gray-600 mb-6">
                                Rostdan ham hisobingizdan chiqmoqchimisiz?
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={handleLogoutCancel}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                                >
                                    Bekor qilish
                                </button>
                                <button
                                    onClick={handleLogoutConfirm}
                                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-medium"
                                >
                                    Chiqish
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Profile Modal */}
            {showEditModal && (
                <div className="fixed inset-0 bg-black/30 backdrop-blur-md backdrop-saturate-150 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full mx-4 p-6">
                        <div>
                            <div className="flex  justify-between items-center !mb-5">
                                <h3 className="text-lg font-semibold text-gray-900">
                                    Profilni tahrirlash
                                </h3>
                                <button
                                    onClick={handleEditCancel}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <Edit size={20} />
                                </button>
                            </div>

                            <div className="!space-y-5">
                                {/* Full Name Field */}
                                <div>
                                    <label className="block !mb-[10px] text-sm font-medium text-gray-700 ">
                                        To'liq ism
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            value={editData.full_name}
                                            onChange={(e) =>
                                                setEditData({
                                                    ...editData,
                                                    full_name: e.target.value,
                                                })
                                            }
                                            disabled={!editableFields.full_name}
                                            className={`flex-1 p-3 border border-gray-300 rounded-xl outline-none transition-colors ${
                                                editableFields.full_name
                                                    ? "focus:ring-2 focus:ring-blue-400 bg-white"
                                                    : "bg-gray-50 text-gray-600"
                                            }`}
                                            placeholder="To'liq ismingizni kiriting"
                                        />
                                        <button
                                            onClick={() =>
                                                toggleEditField("full_name")
                                            }
                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                        >
                                            <Edit size={18} />
                                        </button>
                                    </div>
                                </div>

                                {/* Phone Field */}
                                <div>
                                    <label className="block !mb-[10px] text-sm font-medium text-gray-700 ">
                                        Telefon raqam
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="tel"
                                            value={editData.phone}
                                            onChange={(e) =>
                                                setEditData({
                                                    ...editData,
                                                    phone: e.target.value,
                                                })
                                            }
                                            disabled={!editableFields.phone}
                                            className={`flex-1 p-3 border border-gray-300 rounded-xl outline-none transition-colors ${
                                                editableFields.phone
                                                    ? "focus:ring-2 focus:ring-blue-400 bg-white"
                                                    : "bg-gray-50 text-gray-600"
                                            }`}
                                            placeholder="Telefon raqamingizni kiriting"
                                        />
                                        <button
                                            onClick={() =>
                                                toggleEditField("phone")
                                            }
                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                        >
                                            <Edit size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={handleEditCancel}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                                >
                                    Bekor qilish
                                </button>
                                <button
                                    onClick={handleUpdate}
                                    disabled={!hasChanges}
                                    className={`flex-1 px-4 py-2 rounded-xl transition-colors font-medium ${
                                        hasChanges
                                            ? "bg-blue-600 text-white hover:bg-blue-700"
                                            : "bg-gray-300 text-gray-500 cursor-not-allowed"
                                    }`}
                                >
                                    Saqlash
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
};

export default Profile;
