import { ArrowLeft, MessageCircle, MessageSquareOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { CommentType, Service } from "../types";
import { API } from "../hooks/getApi";
import axios from "axios";
import { timeAgo } from "../hooks/Date";
import Rate from "../components/Rate";
import Footer from "../module/footer";


const Comments = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [service, setService] = useState<Service | null>(null);
    const [comments, setComments] = useState<CommentType[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                // Fetch service details
                const serviceRes = await axios.get(`${API}/api/service/${id}/`);
                setService(serviceRes.data.data);

                // Fetch all comments
                const commentsRes = await axios.get(`${API}/api/service/${id}/reviews/`);
                console.log(commentsRes.data.data.results);
                
                setComments(commentsRes.data.data.results);
            } catch (error) {
                console.log(error);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchData();
        }
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-xl font-semibold text-gray-700">
                        Yuklanmoqda...
                    </h2>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen !pb-[100px] bg-gray-50 overflow-y-auto max-h-screen flex justify-center">
            <div className="w-full mx-auto">
                <div className="bg-white shadow-sm sticky top-0 z-50">
                    <div className="px-4 py-3 justify-between flex items-center">
                        <button
                            onClick={() => navigate(-1)}
                            className="mr-3 p-2 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <ArrowLeft size={24} className="text-gray-700" />
                        </button>
                        <h1 className="text-lg text-center font-semibold text-gray-900 truncate">
                            Sharhlar ({comments.length})
                        </h1>
                        <div></div>
                    </div>
                </div>

                <div className="px-4 py-6">
                    {/* Service Info Header */}
                    {service && (
                        <div className="bg-white  rounded-2xl shadow-lg p-6 mb-6">
                            <div className="flex items-center gap-4">
                                <div className="flex-1">
                                    <h2 className="text-xl font-bold text-gray-900 mb-2">
                                        {service.properties.name}
                                    </h2>
                                    <div className="flex items-center gap-3">
                                        <Rate
                                            value={service.properties.average_rating}
                                            showLabel={false}
                                            readOnly={true}
                                        />
                                        <span className="text-lg font-semibold text-gray-600">
                                            ({service.properties.average_rating})
                                        </span>
                                        <div className="flex items-center text-gray-600">
                                            <MessageCircle size={16} className="mr-1" />
                                            <span className="text-sm">
                                                {service.properties.review_count} ta sharh
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Comments List */}
                    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                        {comments.length > 0 ? (
                            <div className="space-y-6">
                                {comments.map((review, index) => (
                                    <div
                                        key={index}
                                        className="border-b border-gray-100 last:border-b-0 pb-6 last:pb-0"
                                    >
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center">
                                                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                                                    <span className="text-blue-600 font-semibold text-lg">
                                                        {review.user_name.charAt(0).toUpperCase()}
                                                    </span>
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-gray-900 text-lg">
                                                        {review.user_name}
                                                    </div>
                                                    <div className="flex gap-2 items-center mt-1">
                                                        <Rate
                                                            readOnly={true}
                                                            showLabel={false}
                                                            value={review.average_detailed_rating}
                                                        />
                                                        <span className="text-gray-500 font-medium">
                                                            ({review.average_detailed_rating})
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="text-gray-500 text-sm">
                                                {timeAgo(review.created_at)}
                                            </span>
                                        </div>
                                        <p className="text-gray-700 text-base leading-relaxed ml-16">
                                            {review.comment}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-12">
                                <MessageSquareOff size={48} className="text-gray-400 mb-4" />
                                <h2 className="text-xl font-semibold text-gray-600 mb-2">
                                    Hali sharh yo'q
                                </h2>
                                <p className="text-gray-500 text-center">
                                    Bu xizmat uchun hali hech kim sharh qoldirmagan
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};



export default Comments;
