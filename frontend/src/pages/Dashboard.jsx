import React, { useEffect, useState } from 'react';
import api from '../api/axios';

const Dashboard = () => {
    const [potholes, setPotholes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPotholes();
    }, []);

    const fetchPotholes = async () => {
        try {
            const response = await api.get('/pothole/all');
            setPotholes(response.data);
        } catch (error) {
            console.error("Failed to fetch potholes", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>Loading...</div>;
    }

    return (
        <div className="container" style={{ padding: '3rem 1.5rem' }}>
            <h1 className="dashboard-title">
                Pothole Reports <span style={{ fontSize: '1rem', fontWeight: 400, color: 'var(--text-muted)' }}>(Priority Queue)</span>
            </h1>

            <div className="grid">
                {potholes.map((pothole) => (
                    <div key={pothole._id} className="card">
                        <div className="pothole-image-wrapper">
                            <img
                                src={`http://localhost:5000/${pothole.imageUrl.replace("\\", "/")}`}
                                alt="Pothole"
                                className="pothole-img"
                                onError={(e) => { e.target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Found' }}
                            />
                            {pothole.detected && (
                                <span className="badge badge-alert" style={{ position: 'absolute', top: '0.75rem', right: '0.75rem' }}>
                                    {(pothole.areaPx / 1000).toFixed(1)}k px² Area
                                </span>
                            )}
                        </div>
                        <div className="card-body">
                            <div className="info-row">
                                <div>
                                    <p className="label-text">Coordinates</p>
                                    <p className="value-text">
                                        {pothole.location.lat.toFixed(4)}, {pothole.location.lng.toFixed(4)}
                                    </p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <p className="label-text">Confidence</p>
                                    <p className="value-text">
                                        {(pothole.confidence * 100).toFixed(1)}%
                                    </p>
                                </div>
                            </div>
                            <div className="footer-row">
                                <span className="date-text">
                                    {new Date(pothole.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                </span>
                                <span className={`status-badge ${pothole.detected ? 'status-detected' : 'status-review'}`}>
                                    {pothole.detected ? 'Open' : 'Review'}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}

                {potholes.length === 0 && (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '5rem', color: 'var(--text-muted)' }}>
                        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📭</div>
                        <h3 style={{ fontSize: '1.25rem' }}>No reports found</h3>
                        <p>There are no pothole reports in the system yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
