
import { useState } from "react";
import { Link } from "react-router-dom";
import "./DashboardPage.css";

const rooms = [
  {
    id: "CR-1024",
    name: "DSA Practice",
    description: "Solving algorithm problems together",
    language: "C++",
    icon: "</>",
    color: "purple",
    date: "Today",
    status: "Completed",
  },
  {
    id: "CR-2048",
    name: "Mock Interview",
    description: "Technical interview preparation",
    language: "JavaScript",
    icon: "JS",
    color: "yellow",
    date: "Yesterday",
    status: "Completed",
  },
  {
    id: "CR-3096",
    name: "Backend Discussion",
    description: "Building scalable backend systems",
    language: "Python",
    icon: "Py",
    color: "blue",
    date: "2 days ago",
    status: "Completed",
  },
];

function DashboardPage() {
  const [roomId, setRoomId] = useState("");
  const [search, setSearch] = useState("");

  const filteredRooms = rooms.filter((room) =>
    `${room.name} ${room.language} ${room.id}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const handleJoinRoom = (e) => {
    e.preventDefault();

    if (!roomId.trim()) return;

    window.location.href = `/room/${encodeURIComponent(roomId.trim())}`;
  };

  return (
    <div className="dashboard-page">

      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-logo">
          <span className="logo-symbol">{"</>"}</span>
          <span>CodeRoom</span>
        </Link>

        <div className="sidebar-section">
          <span className="sidebar-label">WORKSPACE</span>

          <Link to="/dashboard" className="sidebar-link active">
            <span>▦</span>
            Dashboard
          </Link>

          <Link to="/dashboard/rooms" className="sidebar-link">
            <span>▤</span>
            My Rooms
          </Link>

          <Link to="/dashboard/settings" className="sidebar-link">
            <span>⚙</span>
            Settings
          </Link>
        </div>

        <div className="sidebar-section sidebar-tools">
          <span className="sidebar-label">DEVELOPMENT</span>

          <Link to="/room/demo" className="sidebar-link">
            <span>⌘</span>
            Code Editor
          </Link>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">D</div>
            <div className="user-details">
              <strong>Developer</strong>
              <span>Free Account</span>
            </div>
            <span className="user-menu-icon">···</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">

        {/* Top Navigation */}
        <header className="dashboard-topbar">
          <div className="dashboard-breadcrumb">
            <span>Workspace</span>
            <span>/</span>
            <strong>Dashboard</strong>
          </div>

          <div className="topbar-right">
            <div className="connection-status">
              <span></span>
              Workspace
            </div>

            <div className="topbar-avatar">D</div>
          </div>
        </header>

        <div className="dashboard-content">

          {/* Welcome */}
          <section className="dashboard-welcome">
            <div>
              <span className="welcome-tag">YOUR WORKSPACE</span>
              <h1>Welcome back, Developer <span>👋</span></h1>
              <p>
                Your coding workspace is ready. What are we building today?
              </p>
            </div>

            <Link to="/room/demo" className="primary-create-btn">
              <span>+</span> Create Room
            </Link>
          </section>

          {/* Statistics */}
          <section className="dashboard-stats">
            <article className="stat-card">
              <div className="stat-icon purple-icon">▤</div>
              <div>
                <span>Total Rooms</span>
                <h2>12</h2>
                <small>Your coding spaces</small>
              </div>
            </article>

            <article className="stat-card">
              <div className="stat-icon blue-icon">⌘</div>
              <div>
                <span>Coding Sessions</span>
                <h2>28</h2>
                <small>Total practice sessions</small>
              </div>
            </article>

            <article className="stat-card">
              <div className="stat-icon green-icon">♧</div>
              <div>
                <span>Collaborators</span>
                <h2>5</h2>
                <small>People you've worked with</small>
              </div>
            </article>
          </section>

          {/* Quick Actions */}
          <section className="quick-actions-section">
            <div className="dashboard-section-heading">
              <div>
                <h2>Quick Actions</h2>
                <p>Start or join a coding session.</p>
              </div>
            </div>

            <div className="quick-actions-grid">

              <Link to="/room/demo" className="quick-action-card create-card">
                <div className="quick-action-icon">{"</>"}</div>

                <div className="quick-action-content">
                  <h3>Create a new room</h3>
                  <p>
                    Start a fresh coding session and invite your teammates.
                  </p>
                  <span>Start coding →</span>
                </div>

                <div className="quick-action-decoration">{"</>"}</div>
              </Link>

              <div className="quick-action-card join-card">
                <div className="quick-action-icon join-icon">⌘</div>

                <div className="quick-action-content">
                  <h3>Join an existing room</h3>
                  <p>
                    Enter a room ID shared by your teammate.
                  </p>

                  <form className="join-room-form" onSubmit={handleJoinRoom}>
                    <input
                      type="text"
                      placeholder="Enter room ID..."
                      value={roomId}
                      onChange={(e) => setRoomId(e.target.value)}
                      required
                    />

                    <button type="submit">Join →</button>
                  </form>
                </div>
              </div>

            </div>
          </section>

          {/* Recent Rooms */}
          <section className="recent-rooms-section">
            <div className="dashboard-section-heading">
              <div>
                <h2>Recent Rooms</h2>
                <p>Continue where you left off.</p>
              </div>

              <Link to="/dashboard/rooms" className="view-all-link">
                View all →
              </Link>
            </div>

            <div className="room-search">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search your rooms..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="recent-rooms-list">
              {filteredRooms.length > 0 ? (
                filteredRooms.map((room) => (
                  <article className="recent-room-card" key={room.id}>
                    <div className={`room-language-icon ${room.color}`}>
                      {room.icon}
                    </div>

                    <div className="room-information">
                      <h3>{room.name}</h3>
                      <p>{room.description}</p>
                    </div>

                    <span className="room-language">
                      {room.language}
                    </span>

                    <span className="room-date">{room.date}</span>

                    <span className="room-completed">
                      <span></span>
                      {room.status}
                    </span>

                    <Link
                      to={`/room/${room.id}`}
                      className="room-open-btn"
                    >
                      Open →
                    </Link>
                  </article>
                ))
              ) : (
                <div className="empty-rooms">
                  No rooms found matching "{search}".
                </div>
              )}
            </div>
          </section>

          {/* Bottom Banner */}
          <section className="dashboard-banner">
            <div className="banner-content">
              <span className="banner-label">CODEROOM COMMUNITY</span>
              <h2>Better code. Better together.</h2>
              <p>
                Collaborate, practice interviews, and become a better developer.
              </p>
            </div>

            <div className="banner-symbol">{"{ }"}</div>
          </section>

        </div>
      </main>
    </div>
  );
}

export default DashboardPage;
