import React from 'react';
import { Link } from 'react-router-dom';
import { Camera, CheckCircle, XCircle, Info, ArrowRight } from 'lucide-react';

export const RecordingGuidelines: React.FC = () => {
  const instructions = [
    {
      num: '1',
      title: 'Camera Angle',
      points: [
        'Prefer a clear side-on camera view, approximately perpendicular to the bowling direction.',
        'Keep the camera at a suitable height to capture the complete body.',
        'Avoid extreme camera angles.',
      ],
    },
    {
      num: '2',
      title: 'Full-Body Visibility',
      points: [
        "Keep the bowler's complete body visible.",
        'Capture the head, shoulders, arms, torso, hips, knees, ankles and feet.',
        'Do not crop the feet or bowling arm.',
      ],
    },
    {
      num: '3',
      title: 'Camera Stability',
      points: [
        'Use a tripod or stable surface.',
        'Avoid shaking or moving the camera.',
        'Keep the camera stationary throughout the delivery.',
      ],
    },
    {
      num: '4',
      title: 'Video Quality',
      points: [
        'Prefer 1080p resolution.',
        'Use 60 FPS or higher when available.',
        'Ensure the video is clear and not excessively compressed.',
        'Do not artificially slow down a low-frame-rate recording and treat it as high-frame-rate footage.',
      ],
    },
    {
      num: '5',
      title: 'Proper Lighting',
      points: [
        'Record in daylight or a well-lit environment.',
        'Avoid dark backgrounds, strong shadows and backlighting.',
        'Ensure the bowler is clearly distinguishable from the background.',
      ],
    },
    {
      num: '6',
      title: 'Camera Distance',
      points: [
        'Keep enough distance to capture the entire bowling action.',
        'Ensure the bowler remains visible during the run-up and follow-through.',
        'Avoid excessive zooming.',
      ],
    },
    {
      num: '7',
      title: 'Complete Bowling Action',
      points: [
        'Ensure the video captures: Run-up, Back-foot contact, Front-foot contact, Ball release, and Follow-through.',
      ],
    },
    {
      num: '8',
      title: 'Clear Background',
      points: [
        'Avoid people or objects blocking the bowler.',
        'Prefer an open cricket ground or unobstructed practice area.',
        'Record one bowler at a time.',
      ],
    },
    {
      num: '9',
      title: 'Video Orientation',
      points: [
        'Prefer landscape recording.',
        'Keep the camera orientation consistent.',
        'Avoid unnecessary camera rotation.',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mint-100 text-forest text-xs font-semibold mb-3">
            <Camera className="w-3.5 h-3.5 text-emerald-brand" />
            <span>Recording Guidelines</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-forest">
            How to Record Your Bowling Video for Accurate Analysis
          </h1>
          <p className="text-slate-secondary text-sm sm:text-base mt-3 leading-relaxed">
            Follow these recording guidelines to help PaceGuard detect body movements, identify bowling phases and provide more reliable biomechanical screening results.
          </p>
        </div>

        {/* 9 Recording Instructions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {instructions.map((item) => (
            <div
              key={item.num}
              className="bg-white rounded-2xl border border-slate-border p-6 shadow-card flex flex-col"
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="w-7 h-7 rounded-lg bg-mint-100 text-forest font-bold text-xs flex items-center justify-center flex-shrink-0">
                  {item.num}
                </span>
                <h2 className="text-base font-bold text-forest">{item.title}</h2>
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-secondary leading-relaxed">
                {item.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <span className="text-emerald-brand font-bold mt-0.5">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Recommended vs Not Recommended Examples */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-card">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="w-5 h-5 text-emerald-brand" />
              <h2 className="text-base font-bold text-forest">Recommended Recording</h2>
            </div>
            <div className="aspect-video rounded-xl overflow-hidden border border-mint-200 mb-4 bg-slate-100">
              <img
                src="/reference_capture_setup.jpg"
                alt="Recommended side-on cricket bowling recording setup"
                className="w-full h-full object-cover"
              />
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-main">
              {[
                'Full-body visibility.',
                'Stable side-on camera.',
                'Good lighting.',
                'Clear bowling action.',
                'Complete delivery captured.',
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-brand flex-shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-red-200 p-6 shadow-card">
            <div className="flex items-center gap-2 mb-4">
              <XCircle className="w-5 h-5 text-risk-high" />
              <h2 className="text-base font-bold text-forest">Not Recommended Recording</h2>
            </div>
            <div className="aspect-video rounded-xl overflow-hidden border border-red-200 mb-4 bg-slate-900">
              <img
                src="/reference_broadcast_camera.jpg"
                alt="Example of suboptimal angled or obstructed broadcast camera view"
                className="w-full h-full object-cover opacity-80"
              />
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-main">
              {[
                'Feet or bowling arm cropped.',
                'Camera shaking.',
                'Very dark footage.',
                'Bowler too far away or too close.',
                'Body blocked by another player.',
                'Incomplete bowling action.',
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-risk-high flex-shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Important Accuracy Notice */}
        <div className="p-5 rounded-2xl bg-white border border-mint-200 shadow-soft flex items-start gap-3 text-xs sm:text-sm text-slate-main leading-relaxed mb-10">
          <Info className="w-5 h-5 text-emerald-brand flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-forest">Important Accuracy Notice: </span>
            Video quality and camera positioning directly affect the reliability of pose detection and biomechanical measurements. Clear recordings help PaceGuard analyze bowling movements more effectively. If body landmarks are missing, obstructed or detected with low confidence, some measurements and risk-screening results may be less reliable.
          </div>
        </div>

        <div className="flex justify-center">
          <Link
            to="/video-analysis"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-emerald-brand to-forest hover:from-emerald-hover hover:to-forest-deep text-white shadow-card transition-all duration-200 hover:-translate-y-0.5"
          >
            <span>Start Bowling Analysis</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    </div>
  );
};
