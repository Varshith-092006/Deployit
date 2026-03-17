import { useEffect, useState } from 'react';
import { getProfile } from '../api';
import { useWebSocket } from '../hooks/useWebSocket';
import { Bell, Briefcase, FileText, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = ({ user }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Connect to websocket
  const { messages, isConnected } = useWebSocket('ws://localhost:8000/ws/updates');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getProfile(user.email);
        setProfile(data);
      } catch (err) {
        console.error("Error fetching profile", err);
      } finally {
        setLoading(false);
      }
    };
    
    if (user?.email) {
      fetchProfile();
    }
  }, [user]);

  // Extract latest alert if any
  const latestAlert = messages.length > 0 ? messages[0] : null;

  if (loading) return <div className="p-8 flex justify-center"><div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin"></div></div>;

  return (
    <div className="max-w-7xl mx-auto w-full animate-slide-up">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
            Welcome back, {profile?.name || user.name}!
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Here's your networking and opportunity overview.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            {isConnected ? (
              <>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </>
            ) : (
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            )}
          </span>
          <span className="text-sm text-slate-600 dark:text-slate-400">{isConnected ? 'Live' : 'Disconnected'}</span>
        </div>
      </div>

      {latestAlert && (
          <div className="mb-8 glass-panel p-4 border-l-4 border-l-primary flex items-start gap-4">
            <div className="bg-primary/20 p-2 rounded-lg text-primary">
              <Bell size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-slate-900 dark:text-white">{latestAlert.message}</h3>
              {latestAlert.news && latestAlert.news.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">Top News:</p>
                  <a href={latestAlert.news[0].url} target="_blank" rel="noopener noreferrer" className="text-sm text-secondary hover:underline">
                    {latestAlert.news[0].title}
                  </a>
                </div>
              )}
            </div>
          </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Profile Snapshot */}
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4 text-primary">
              <FileText size={24} />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Resume Status</h2>
            </div>
            
            {profile?.resume_text ? (
              <div className="space-y-4">
                <div className="bg-green-500/10 border border-green-500/20 p-3 rounded-lg flex items-center gap-3 text-green-600 dark:text-green-400">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span>Resume parsed and analyzed successfully</span>
                </div>
                
                {profile.strengths && profile.strengths.length > 0 && (
                   <div>
                     <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Identified Strengths:</p>
                     <div className="flex flex-wrap gap-2">
                       {profile.strengths.slice(0, 3).map((s, i) => (
                         <span key={i} className="px-2 py-1 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs rounded-md border border-slate-300 dark:border-slate-700">
                           {s}
                         </span>
                       ))}
                       {profile.strengths.length > 3 && (
                         <span className="px-2 py-1 bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-500 text-xs rounded-md border border-slate-300 dark:border-slate-700">
                           +{profile.strengths.length - 3} more
                         </span>
                       )}
                     </div>
                   </div>
                )}
              </div>
            ) : (
              <div className="text-center py-6 bg-slate-100 dark:bg-slate-800/50 rounded-lg border border-slate-300 dark:border-slate-700 border-dashed">
                <p className="text-slate-600 dark:text-slate-400 mb-4">No resume uploaded yet.</p>
                <Link to="/resume" className="btn-primary inline-flex items-center gap-2">
                  Upload Resume <ChevronRight size={16} />
                </Link>
              </div>
            )}
          </div>
          
          {profile?.resume_text && (
            <Link to="/resume" className="mt-6 text-sm text-secondary hover:text-slate-900 dark:hover:text-white flex items-center gap-1 transition-colors">
              View full analysis <ChevronRight size={14} />
            </Link>
          )}
        </div>

        {/* Action Panel */}
        <div className="glass-panel p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 rounded-full blur-2xl"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4 text-secondary">
              <Briefcase size={24} />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Opportunity Matches</h2>
            </div>
            
            {!profile?.resume_text ? (
               <p className="text-slate-600 dark:text-slate-400">Match score accuracy is limited without a resume. Upload your resume for personalized AI matching.</p>
            ) : (
               <p className="text-slate-600 dark:text-slate-400">Your profile is fully optimized. The AI is ready to find your best matches based on semantic similarity to your background.</p>
            )}
          </div>
          
          <Link to="/matches" className="btn-primary mt-6 w-full flex justify-center items-center gap-2 bg-gradient-to-r from-primary to-secondary relative z-10 text-white">
             Find Matches <ChevronRight size={18} />
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
