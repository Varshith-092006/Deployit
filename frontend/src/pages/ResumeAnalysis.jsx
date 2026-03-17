import { useState, useEffect } from 'react';
import { uploadResume, getProfile } from '../api';
import { UploadCloud, CheckCircle2, AlertTriangle, Lightbulb, Compass } from 'lucide-react';

const ResumeAnalysis = ({ user }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // Load existing profile analysis if present
    const fetchExisting = async () => {
      try {
        const data = await getProfile(user.email);
        if (data.resume_text) {
          setAnalysis({
            strengths: data.strengths,
            weaknesses: data.weaknesses,
            missing_skills: data.skills,
            suggestions: data.suggestions
          });
        }
      } catch (err) {
        console.error(err);
      }
    };
    if(user?.email) fetchExisting();
  }, [user]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== 'application/pdf') {
        setError('Only PDF files are supported.');
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    
    try {
      const res = await uploadResume(user.id, file);
      setAnalysis(res);
      setFile(null); // clear selection
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to analyze resume. Make sure Gemini API is active.');
    } finally {
      setUploading(false);
    }
  };

  const Section = ({ title, items, icon, colorClass, bgClass }) => (
    <div className="glass-panel p-6 h-full">
      <div className={`flex items-center gap-3 mb-4 ${colorClass}`}>
        {icon}
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
      </div>
      {items && items.length > 0 ? (
        <ul className="space-y-3">
          {items.map((item, i) => (
            <li key={i} className="flex gap-3 text-sm text-slate-700 dark:text-slate-300">
              <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${bgClass}`}></span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-slate-500 text-sm italic">No data available.</p>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto w-full animate-slide-up">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">AI Resume Analysis</h1>
        <p className="text-slate-600 dark:text-slate-400">Upload your PDF resume to get instant feedback powered by Gemini.</p>
      </div>

      <div className="glass-panel p-8 mb-8 text-center border-dashed border-2 border-slate-300 dark:border-slate-600 hover:border-primary transition-colors cursor-pointer relative">
        <input 
          type="file" 
          accept="application/pdf"
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        
        <div className="flex flex-col items-center justify-center p-4">
          <div className="w-16 h-16 bg-primary/20 text-primary rounded-full flex items-center justify-center mb-4">
            <UploadCloud size={32} />
          </div>
          <h3 className="text-xl font-medium text-slate-900 dark:text-white mb-2">
            {file ? file.name : 'Drag & drop or click to upload PDF'}
          </h3>
          <p className="text-slate-600 dark:text-slate-400 text-sm mb-6">Max file size 5MB.</p>
          
          <button 
            onClick={(e) => { e.stopPropagation(); handleUpload(); }}
            disabled={!file || uploading}
            className={`btn-primary relative z-20 text-white ${(!file || uploading) ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {uploading ? 'Analyzing with AI...' : 'Analyze Resume'}
          </button>
        </div>
      </div>
      
      {error && <div className="bg-red-500/10 dark:bg-red-500/20 text-red-600 dark:text-red-200 p-4 rounded-lg mb-8 border border-red-500/30">{error}</div>}

      {analysis && (
        <div className="animate-fade-in relative">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <span className="bg-primary w-2 h-8 rounded-full"></span>
            Analysis Results
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Section 
              title="Strengths" 
              items={analysis.strengths} 
              icon={<CheckCircle2 />} 
              colorClass="text-green-600 dark:text-green-400" 
              bgClass="bg-green-500" 
            />
            <Section 
              title="Areas for Improvement" 
              items={analysis.weaknesses} 
              icon={<AlertTriangle />} 
              colorClass="text-yellow-600 dark:text-yellow-400" 
              bgClass="bg-yellow-500" 
            />
            <Section 
              title="Missing Tech Skills" 
              items={analysis.missing_skills} 
              icon={<Compass />} 
              colorClass="text-orange-600 dark:text-orange-400" 
              bgClass="bg-orange-500" 
            />
            <Section 
              title="AI Suggestions" 
              items={analysis.suggestions} 
              icon={<Lightbulb />} 
              colorClass="text-primary" 
              bgClass="bg-primary" 
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeAnalysis;
