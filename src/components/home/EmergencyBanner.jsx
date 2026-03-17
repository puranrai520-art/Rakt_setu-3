import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';

export default function EmergencyBanner({ requests }) {
    return (
        <div className="bg-primary text-white py-3 px-4 text-center text-sm font-semibold flex items-center justify-center gap-3 z-40 relative">
            <AlertTriangle className="w-4 h-4 animate-pulse flex-shrink-0" />
            <span>
                🆘 {requests.length} Critical Blood Request{requests.length > 1 ? 's' : ''} Active —
                {requests[0] && ` ${requests[0].blood_group} needed at ${requests[0].hospital_name}`}
            </span>
            <Link to="/FindBlood" className="underline ml-2 hover:no-underline">View Now →</Link>
        </div>
    );
}