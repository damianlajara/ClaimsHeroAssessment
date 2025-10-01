import { useUserStore } from '@/store/userStore';
import { useNavigate } from 'react-router';

export default function NavHeader() {
  const user = useUserStore((state) => state.user);
  const logout = useUserStore((state) => state.logout);
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="bg-white border-b p-4 shadow-sm flex items-center justify-between">
      <div className="text-sm text-gray-600">Hi, {user.username}</div>
      <button
        onClick={handleLogout}
        className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
      >
        Logout
      </button>
    </div>
  );
}
