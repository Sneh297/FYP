import React, { useState } from 'react';
import api from '../api/axios';

const Home = () => {

    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [uploadStatus, setUploadStatus] = useState(null);
    const [result, setResult] = useState(null);
    const [location, setLocation] = useState({ lat: 28.6139, lng: 77.2090 });

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreview(URL.createObjectURL(file));
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        setLocation({
                            lat: position.coords.latitude,
                            lng: position.coords.longitude
                        });
                    },
                    (error) => { console.warn(error); }
                );
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedFile) return;

        setLoading(true);
        setUploadStatus(null);
        setResult(null);

        const formData = new FormData();
        formData.append('image', selectedFile);
        formData.append('lat', location.lat);
        formData.append('lng', location.lng);

        try {
            const response = await api.post('/pothole/report', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setResult(response.data);
            setUploadStatus('success');
        } catch (error) {
            console.error(error);
            setUploadStatus('error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ padding: '3rem 1.5rem' }}>
            <div className="max-w-md card">
                <div className="card-header text-center">
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Report a Pothole</h2>
                    <p style={{ color: 'var(--text-muted)' }}>
                        Upload a photo to detect and report road damage.
                    </p>
                </div>

                <div className="card-body">
                    <form onSubmit={handleSubmit}>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <div className="upload-area">
                                <input
                                    type="file"
                                    className="file-input"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                />

                                {preview ? (
                                    <img src={preview} alt="Preview" className="preview-img" />
                                ) : (
                                    <div style={{ color: 'var(--gray-400)' }}>
                                        <svg style={{ width: '4rem', height: '4rem', margin: '0 auto', marginBottom: '1rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <title>Upload Icon</title>
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                        </svg>
                                        <p style={{ fontWeight: 500, color: 'var(--gray-700)' }}>Click to upload or drag and drop</p>
                                        <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>PNG, JPG, GIF up to 10MB</p>
                                    </div>
                                )}
                            </div>
                        </div>



                        <button
                            type="submit"
                            disabled={!selectedFile || loading}
                            className="btn btn-primary"
                        >
                            {loading ? 'Processing...' : 'Submit Report'}
                        </button>
                    </form>

                    {uploadStatus === 'success' && (
                        <div className="alert alert-success">
                            <svg style={{ width: '1.5rem', height: '1.5rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 600 }}>Report Submitted!</h3>
                                <div style={{ fontSize: '0.9rem', marginTop: '0.25rem' }}>
                                    <p>{result?.detected ? `Pothole Detected! (Confidence: ${(result.confidence * 100).toFixed(1)}%)` : "No pothole detected by AI."}</p>
                                </div>
                            </div>
                        </div>
                    )}
                    {uploadStatus === 'error' && (
                        <div className="alert alert-error">
                            <svg style={{ width: '1.5rem', height: '1.5rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 600 }}>Submission Failed</h3>
                                <p style={{ margin: 0, fontSize: '0.9rem' }}>Please try again later.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Home;
