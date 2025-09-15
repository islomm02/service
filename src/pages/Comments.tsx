import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { data } from "../hooks/array";
import type { Service } from "../types";


const Comments = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [service, setService] = useState<Service | null>(null);
    useEffect(() => {
        // @ts-ignore
        setService(data.find((item) => item.id === Number(id)) || null);
    }, [id]);
    return (
        <div className="mx-[20px]  ">
            <div className="bg-white  shadow-sm sticky top-0 z-50">
                <div className="px-4 py-3 justify-between flex items-center">
                    <button
                        onClick={() => navigate(-1)}
                        className="mr-3 p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <ArrowLeft size={24} className="text-gray-700" />
                    </button>
                    <h1 className="text-lg text-center  font-semibold text-gray-900 truncate">
                        {service?.properties.name}
                    </h1>
                    <div></div>
                </div>
            </div>
        </div>
    );
};



export default Comments;
