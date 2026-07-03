import React, { useState } from 'react';
import { 
  Upload, 
  X, 
  Video, 
  Briefcase, 
  FileText, 
  Info,
  ChevronRight
} from 'lucide-react';

const InterviewSetup = ({ onStart }) => {
  const [selectedRole, setSelectedRole] = useState(null);
  const [file, setFile] = useState(null);

  const roles = [
    'Frontend Developer',
    'Backend Developer',
    'Full-Stack Developer',
    'Data Scientist',
    'DevOps Engineer',
    'UI/UX Designer'
  ];

  const handleFileChange = (e) => {
    const uploadedFile = e.target.files[0];
    if (uploadedFile) {
      setFile({
        name: uploadedFile.name,
        size: (uploadedFile.size / 1024).toFixed(1) + ' KB'
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-700">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-100 text-purple-600 text-xs font-bold uppercase tracking-wider">
           <Video size={14} /> AI-Powered Interview Simulation
        </div>
        <h2 className="text-5xl font-black text-main tracking-tight">Mock Interview Practice</h2>
        <p className="text-muted text-lg font-medium">Select your target role and upload your resume to begin.</p>
      </div>

      {/* Role Selection Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {roles.map((role) => (
          <button
            key={role}
            onClick={() => setSelectedRole(role)}
            className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-4 group ${
              selectedRole === role 
                ? 'border-primary bg-primary/5 shadow-lg' 
                : 'border-main bg-panel hover:border-primary/30'
            }`}
          >
            <div className={`p-3 rounded-xl transition-all ${selectedRole === role ? 'bg-primary text-white' : 'bg-base text-muted group-hover:text-primary'}`}>
               <Briefcase size={24} />
            </div>
            <span className={`font-bold text-sm ${selectedRole === role ? 'text-primary' : 'text-main'}`}>{role}</span>
          </button>
        ))}
      </div>

      {/* Resume Upload Section */}
      <div className="bg-panel rounded-3xl p-10 border-2 border-dashed border-main space-y-6">
        <div className="flex items-center gap-4 mb-2">
           <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FileText size={24} />
           </div>
           <div>
             <h4 className="text-xl font-black text-main">Upload Your Resume (Optional)</h4>
             <p className="text-muted text-sm font-medium">Our AI will personalize questions based on your experience.</p>
           </div>
        </div>

        {!file ? (
          <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-main rounded-2xl cursor-pointer hover:bg-base transition-all group">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Upload size={32} className="text-muted group-hover:text-primary transition-all mb-4" />
              <p className="mb-2 text-sm text-muted font-bold"><span className="text-primary">Click to upload</span> or drag and drop</p>
              <p className="text-[10px] text-muted font-bold uppercase tracking-widest opacity-60">PDF, DOC, DOCX (MAX. 5MB)</p>
            </div>
            <input type="file" className="hidden" accept=".pdf,.doc,.docx" onChange={handleFileChange} />
          </label>
        ) : (
          <div className="flex items-center justify-between p-6 bg-base rounded-2xl border border-primary/20">
             <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 text-primary rounded-xl">
                   <FileText size={20} />
                </div>
                <div>
                   <div className="text-sm font-black text-main">{file.name}</div>
                   <div className="text-[10px] font-bold text-muted uppercase">{file.size}</div>
                </div>
             </div>
             <button onClick={() => setFile(null)} className="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-all">
                <X size={20} />
             </button>
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl flex items-start gap-4">
         <div className="p-2 bg-blue-100 text-blue-600 rounded-lg mt-1">
            <Info size={18} />
         </div>
         <div className="space-y-1">
            <h5 className="font-black text-blue-900 text-sm">Interview Format Info</h5>
            <p className="text-blue-800/70 text-xs font-medium leading-relaxed">
              This session includes 5 core questions covering technical skills, behavioral fit, and situational analysis. Ensure your microphone is working.
            </p>
         </div>
      </div>

      <button 
        disabled={!selectedRole}
        onClick={() => onStart(selectedRole)}
        className={`w-full py-5 rounded-2xl font-black text-lg transition-all flex items-center justify-center gap-3 shadow-xl ${
          selectedRole 
            ? 'bg-primary text-white hover:opacity-90 active:scale-[0.98]' 
            : 'bg-gray-200 text-gray-400 cursor-not-allowed grayscale'
        }`}
      >
        START INTERVIEW <ChevronRight size={24} />
      </button>
    </div>
  );
};

export default InterviewSetup;
