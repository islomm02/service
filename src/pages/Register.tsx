import {
    Eye,
    EyeOff,
    X,
    User,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useCookies } from "react-cookie";
import { useNavigate } from "react-router-dom";
import Footer from "../module/footer";
import axios from "axios";
import { API } from "../hooks/getApi";

const Register = () => {
    const [cookies] = useCookies(["token"]);
    const navigate = useNavigate();

    useEffect(() => {
        if (cookies.token) {
            navigate("/profile");
        }
    }, [cookies.token, navigate]);

    const [formData, setFormData] = useState({
        fullName: "",
        phone: "+998 ",
        password: "",
        confirmPassword: ""
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({
        fullName: "",
        phone: "",
        password: "",
        confirmPassword: ""
    });

    const formatPhoneNumber = (value: string) => {
        const digits = value.replace(/\D/g, '');
        if (digits.length <= 3) return "+998 ";
        if (digits.length <= 5) return `+998 ${digits.slice(3)}`;
        if (digits.length <= 8) return `+998 ${digits.slice(3, 5)} ${digits.slice(5)}`;
        if (digits.length <= 12) {
            return `+998 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10, 12)}`;
        }
        // Limit to 12 digits total (998 + 9 digits)
        return `+998 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10, 12)}`;
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value.length < 5) {
            setFormData(prev => ({ ...prev, phone: "+998 " }));
            return;
        }
        const formatted = formatPhoneNumber(value);
        setFormData(prev => ({ ...prev, phone: formatted }));

        if (errors.phone) {
            setErrors(prev => ({ ...prev, phone: "" }));
        }
    };

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field as keyof typeof errors]) {
            setErrors(prev => ({ ...prev, [field]: "" }));
        }
    };

    const validateForm = () => {
        const newErrors = {
            fullName: "",
            phone: "",
            password: "",
            confirmPassword: ""
        };
        let isValid = true;

        if (formData.fullName.trim().length < 2) {
            newErrors.fullName = "To'liq ism kamida 2 ta belgidan iborat bo'lishi kerak";
            isValid = false;
        }

        if (formData.phone.replace(/\D/g, '').length !== 12) {
            newErrors.phone = "Telefon raqam to'liq kiritilishi kerak";
            isValid = false;
        }

        if (formData.password.length < 6) {
            newErrors.password = "Parol kamida 6 ta belgidan iborat bo'lishi kerak";
            isValid = false;
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = "Parollar mos kelmaydi";
            isValid = false;
        }

        if (formData.confirmPassword.length === 0) {
            newErrors.confirmPassword = "Parolni tasdiqlang";
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsLoading(true);
        try {
            const cleanPhone = formData.phone.replace(/\D/g, ''); // Remove all non-digits
            const res = await axios.post(`${API}/api/userx/register/`, {
                full_name: formData.fullName,
                phone: cleanPhone,
                password: formData.password
            })
            if(res.status === 201){
                
                navigate("/profile")
            }
            console.log(res);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={{ backgroundImage: 'url("/auth-bg.jpg")' }} className="bg-cover z-50 bg-center min-h-screen">
            <div className="bg-black/50 min-h-screen">
                <div className="flex p-5 flex-col justify-center min-h-screen items-center">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-[400px] w-full">
                        <h2 className="text-[20px] font-bold text-center !mb-6 text-gray-800">
                            Ro'yxatdan o'tish
                        </h2>
                        <form onSubmit={handleSubmit} className="!space-y-4">
                            {/* Full Name Input */}
                            <div>
                                <label className="block  text-sm font-medium text-gray-700 !mb-1">
                                    To'liq ismingizni kiriting:
                                </label>
                                <div className="relative">
                                    <input
                                        value={formData.fullName}
                                        onChange={(e) => handleInputChange('fullName', e.target.value)}
                                        className={`w-full px-4 pl-9 py-3 pr-10 border rounded-lg transition-colors ${
                                            errors.fullName
                                                ? 'border-red-500 focus:ring-red-200'
                                                : 'border-gray-300 focus:ring-blue-200'
                                        } focus:ring-2 focus:outline-none`}
                                        type="text"
                                        placeholder="Ism Familiya"
                                    />
                                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                                        <User size={18} className="text-gray-400" />
                                    </div>
                                    {formData.fullName.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                handleInputChange('fullName', '');
                                                setErrors(prev => ({ ...prev, fullName: "" }));
                                            }}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        >
                                            <X size={18} />
                                        </button>
                                    )}
                                </div>
                                {errors.fullName && (
                                    <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>
                                )}
                            </div>

                            {/* Phone Input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 !mb-1">
                                    Telefon raqamingizni kiriting:
                                </label>
                                <div className="relative">
                                    <input
                                        value={formData.phone}
                                        onChange={handlePhoneChange}
                                        className={`w-full px-4 py-3 pr-10 border rounded-lg transition-colors ${
                                            errors.phone
                                                ? 'border-red-500 focus:ring-red-200'
                                                : 'border-gray-300 focus:ring-blue-200'
                                        } focus:ring-2 focus:outline-none`}
                                        type="text"
                                        placeholder="+998 "
                                        maxLength={19}
                                    />
                                    {formData.phone.length > 5 && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setFormData(prev => ({ ...prev, phone: "+998 " }));
                                                setErrors(prev => ({ ...prev, phone: "" }));
                                            }}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        >
                                            <X size={18} />
                                        </button>
                                    )}
                                </div>
                                {errors.phone && (
                                    <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                                )}
                            </div>

                            {/* Password Input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 !mb-1">
                                    Parolni kiriting:
                                </label>
                                <div className="relative">
                                    <input
                                        value={formData.password}
                                        onChange={(e) => handleInputChange('password', e.target.value)}
                                        className={`w-full px-4 py-3 pr-20 border rounded-lg transition-colors ${
                                            errors.password
                                                ? 'border-red-500 focus:ring-red-200'
                                                : 'border-gray-300 focus:ring-blue-200'
                                        } focus:ring-2 focus:outline-none`}
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Parolni kiriting"
                                    />
                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex gap-1">
                                        {formData.password.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    handleInputChange('password', '');
                                                    setErrors(prev => ({ ...prev, password: "" }));
                                                }}
                                                className="text-gray-400 hover:text-gray-600"
                                            >
                                                <X size={18} />
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="text-gray-400 hover:text-gray-600"
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>
                                {errors.password && (
                                    <p className="text-red-500 text-sm mt-1">{errors.password}</p>
                                )}
                            </div>

                            {/* Confirm Password Input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 !mb-1">
                                    Parolni tasdiqlang:
                                </label>
                                <div className="relative">
                                    <input
                                        value={formData.confirmPassword}
                                        onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                                        className={`w-full px-4 py-3 pr-20 border rounded-lg transition-colors ${
                                            errors.confirmPassword
                                                ? 'border-red-500 focus:ring-red-200'
                                                : 'border-gray-300 focus:ring-blue-200'
                                        } focus:ring-2 focus:outline-none`}
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="Parolni takrorlang"
                                    />
                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex gap-1">
                                        {formData.confirmPassword.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    handleInputChange('confirmPassword', '');
                                                    setErrors(prev => ({ ...prev, confirmPassword: "" }));
                                                }}
                                                className="text-gray-400 hover:text-gray-600"
                                            >
                                                <X size={18} />
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="text-gray-400 hover:text-gray-600"
                                        >
                                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>
                                {errors.confirmPassword && (
                                    <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>
                                )}
                            </div>

                            <p className="text-[15px] text-center text-gray-600">
                                Allaqachon hisobingiz bormi?{" "}
                                <a href="/profile" className="text-blue-600 underline hover:text-blue-800">
                                    Kirish
                                </a>
                            </p>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className={`w-full py-3 rounded-lg font-medium transition-all ${
                                    isLoading
                                        ? 'bg-gray-400 cursor-not-allowed'
                                        : 'bg-blue-500 hover:bg-blue-600 active:bg-blue-700'
                                } text-white flex items-center justify-center gap-2`}
                            >
                                {isLoading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Ro'yxatdan o'tish...
                                    </>
                                ) : (
                                    'Ro\'yxatdan o\'tish'
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default Register;