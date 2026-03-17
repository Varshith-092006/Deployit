import { useState, useEffect } from 'react';
import { getMatches } from '../api';
import { Briefcase, Building2, MapPin, ExternalLink, Activity, Target, Compass } from 'lucide-react';

const Results = ({ user }) => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const data = await getMatches(user.id);
        setMatches(data);
      } catch (err) {
        console.error(err);
        setError('Failed to load matches. Make sure your resume is uploaded and APIs are active.');
      } finally {
        setLoading(false);
      }
    };
    if (user?.id) fetchMatches();
  }, [user]);

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-12">
        <div className="w-16 h-16 rounded-full border-4 border-slate-200 dark:border-slate-800 border-t-primary animate-spin mb-4"></div>
        <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
          AI is finding your best matches...
        </h2>
        <p className="text-slate-500 mt-2">Computing semantic similarities and generating insights.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto w-full animate-fade-in relative z-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 text-slate-900 dark:text-white flex items-center gap-3">
          <Briefcase className="text-primary" />
          Opportunity Matches
        </h1>
        <p className="text-slate-600 dark:text-slate-400">AI-ranked opportunities based on your profile and resume data.</p>
      </div>

      {error ? (
        <div className="bg-red-500/10 dark:bg-red-500/20 text-red-600 dark:text-red-200 p-6 rounded-xl border border-red-500/30 text-center glass-panel">
          <AlertTriangle className="mx-auto mb-2" size={32} />
          {error}
        </div>
      ) : matches.length === 0 ? (
        <div className="glass-panel p-12 text-center border-dashed border-2 border-slate-300 dark:border-slate-700">
          <Target className="mx-auto mb-4 text-slate-400" size={48} />
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-2">No matches found yet</h2>
          <p className="text-slate-500">Update your profile or upload your resume to get matched.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {matches.map((match, idx) => (
            <div key={idx} className="glass-panel p-6 flex flex-col md:flex-row gap-6 relative overflow-hidden group">
              {/* Score indicator border */}
              <div 
                className="absolute left-0 top-0 bottom-0 w-2"
                style={{ backgroundColor: `hsl(${match.match_score * 120}, 70%, 50%)` }}
              ></div>
              
              <div className="flex-grow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{match.title}</h2>
                    <div className="flex flex-wrap gap-4 text-sm text-slate-600 dark:text-slate-300">
                      {match.company && (
                        <div className="flex items-center gap-1">
                          <Building2 size={16} className="text-slate-400" />
                          <span>{match.company.display_name}</span>
                        </div>
                      )}
                      {match.location && (
                        <div className="flex items-center gap-1">
                          <MapPin size={16} className="text-slate-400" />
                          <span>{match.location.display_name}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end">
                    <div className="text-sm text-slate-500 mb-1">Match Score</div>
                    <div className="flex items-center gap-2">
                       <Activity className="text-primary" size={20} />
                       <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
                          {Math.round(match.match_score * 100)}%
                       </span>
                    </div>
                  </div>
                </div>

                <div className="mb-6 p-4 bg-primary/5 dark:bg-primary/10 rounded-xl border border-primary/20">
                  <h3 className="text-sm font-semibold text-primary mb-2 flex items-center gap-2">
                    <Target size={16} /> Why it's a match
                  </h3>
                  <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                    {match.explanation}
                  </p>
                </div>
                
                <div className="flex flex-col md:flex-row justify-between items-end gap-4">
                  {match.missing_skills && match.missing_skills.length > 0 && (
                    <div className="w-full md:w-2/3">
                      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                        <Compass size={14} /> Skills to acquire for this role
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {match.missing_skills.map((skill, i) => (
                          <span key={i} className="px-2 py-1 bg-orange-50 dark:bg-orange-500/10 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-500/20 text-xs rounded-md">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <a 
                    href={match.redirect_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="btn-primary whitespace-nowrap flex items-center gap-2 text-sm text-white"
                  >
                    View Details <ExternalLink size={16} />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Results;
