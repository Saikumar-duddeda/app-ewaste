import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { Shield, LogOut, BarChart3, Users, CheckCircle, XCircle, Clock, Award } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [pendingRequests, setPendingRequests] = useState([]);
  const [approvedRequests, setApprovedRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const adminData = localStorage.getItem('admin');
    if (!adminData) {
      navigate('/admin/login');
      return;
    }
    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    try {
      const [pending, approved, allUsers, stats] = await Promise.all([
        axios.get(`${API}/ewaste/pending`),
        axios.get(`${API}/ewaste/approved`),
        axios.get(`${API}/admin/users`),
        axios.get(`${API}/admin/analytics`)
      ]);
      
      setPendingRequests(pending.data);
      setApprovedRequests(approved.data);
      setUsers(allUsers.data);
      setAnalytics(stats.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    }
  };

  const handleApproveReject = async (requestId, action) => {
    setLoading(true);
    try {
      await axios.post(`${API}/admin/approve`, {
        request_id: requestId,
        action: action
      });
      
      toast.success(action === 'approve' ? 'Request approved successfully!' : 'Request rejected');
      setSelectedRequest(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Action failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin');
    navigate('/');
    toast.success('Logged out successfully');
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="glass-effect sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <span className="text-2xl font-bold text-green-700">Admin Portal</span>
                <p className="text-xs text-gray-500">E-Cycle Management System</p>
              </div>
            </div>
            <Button
              data-testid="admin-logout-btn"
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="border-red-300 text-red-600 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 mt-8">
        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="grid w-full max-w-3xl mx-auto grid-cols-4 mb-8">
            <TabsTrigger data-testid="analytics-tab" value="analytics">
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger data-testid="pending-tab" value="pending">
              <Clock className="w-4 h-4 mr-2" />
              Pending
            </TabsTrigger>
            <TabsTrigger data-testid="approved-tab" value="approved">
              <CheckCircle className="w-4 h-4 mr-2" />
              Approved
            </TabsTrigger>
            <TabsTrigger data-testid="users-tab" value="users">
              <Users className="w-4 h-4 mr-2" />
              Users
            </TabsTrigger>
          </TabsList>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <div className="space-y-6 animate-fade-in">
              <Card className="glass-effect border-green-200">
                <CardHeader>
                  <CardTitle className="text-2xl">System Analytics</CardTitle>
                  <CardDescription>Overview of portal statistics</CardDescription>
                </CardHeader>
                <CardContent>
                  {analytics && (
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="text-center p-6 bg-blue-50 rounded-xl">
                        <Users className="w-12 h-12 text-blue-600 mx-auto mb-2" />
                        <div className="text-3xl font-bold text-blue-700">{analytics.total_users}</div>
                        <div className="text-sm text-gray-600 mt-1">Total Users</div>
                      </div>
                      <div className="text-center p-6 bg-green-50 rounded-xl">
                        <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-2" />
                        <div className="text-3xl font-bold text-green-700">{analytics.approved_requests}</div>
                        <div className="text-sm text-gray-600 mt-1">Approved Requests</div>
                      </div>
                      <div className="text-center p-6 bg-yellow-50 rounded-xl">
                        <Clock className="w-12 h-12 text-yellow-600 mx-auto mb-2" />
                        <div className="text-3xl font-bold text-yellow-700">{analytics.pending_requests}</div>
                        <div className="text-sm text-gray-600 mt-1">Pending Requests</div>
                      </div>
                      <div className="text-center p-6 bg-red-50 rounded-xl">
                        <XCircle className="w-12 h-12 text-red-600 mx-auto mb-2" />
                        <div className="text-3xl font-bold text-red-700">{analytics.rejected_requests}</div>
                        <div className="text-sm text-gray-600 mt-1">Rejected Requests</div>
                      </div>
                      <div className="text-center p-6 bg-purple-50 rounded-xl">
                        <Award className="w-12 h-12 text-purple-600 mx-auto mb-2" />
                        <div className="text-3xl font-bold text-purple-700">{analytics.certificates_issued}</div>
                        <div className="text-sm text-gray-600 mt-1">Certificates Issued</div>
                      </div>
                      <div className="text-center p-6 bg-gray-50 rounded-xl">
                        <BarChart3 className="w-12 h-12 text-gray-600 mx-auto mb-2" />
                        <div className="text-3xl font-bold text-gray-700">{analytics.total_requests}</div>
                        <div className="text-sm text-gray-600 mt-1">Total Requests</div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Pending Requests Tab */}
          <TabsContent value="pending">
            <Card className="glass-effect border-yellow-200 animate-fade-in">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center">
                  <Clock className="w-6 h-6 mr-2 text-yellow-600" />
                  Pending Requests
                </CardTitle>
                <CardDescription>Review and approve e-waste submissions</CardDescription>
              </CardHeader>
              <CardContent>
                {pendingRequests.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No pending requests</p>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {pendingRequests.map((req) => (
                      <div
                        key={req.id}
                        className="border rounded-lg overflow-hidden hover:shadow-lg transition-all cursor-pointer"
                        onClick={() => setSelectedRequest(req)}
                        data-testid={`pending-request-${req.id}`}
                      >
                        <img
                          src={req.image_base64}
                          alt={req.item_name}
                          className="w-full h-48 object-cover"
                        />
                        <div className="p-4">
                          <h3 className="font-semibold text-lg">{req.item_name}</h3>
                          <p className="text-sm text-gray-500">{req.category}</p>
                          <p className="text-sm text-gray-600 mt-1">By: {req.user_name}</p>
                          <Badge className="mt-2 bg-yellow-100 text-yellow-700 border-yellow-300">
                            Pending Review
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Approved Requests Tab */}
          <TabsContent value="approved">
            <Card className="glass-effect border-green-200 animate-fade-in">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center">
                  <CheckCircle className="w-6 h-6 mr-2 text-green-600" />
                  Approved Requests
                </CardTitle>
                <CardDescription>Successfully processed submissions</CardDescription>
              </CardHeader>
              <CardContent>
                {approvedRequests.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No approved requests yet</p>
                ) : (
                  <div className="space-y-3">
                    {approvedRequests.map((req) => (
                      <div
                        key={req.id}
                        className="flex items-center justify-between p-4 bg-white rounded-lg border"
                        data-testid={`approved-request-${req.id}`}
                      >
                        <div className="flex items-center space-x-4">
                          <img
                            src={req.image_base64}
                            alt={req.item_name}
                            className="w-16 h-16 object-cover rounded"
                          />
                          <div>
                            <p className="font-medium">{req.item_name}</p>
                            <p className="text-sm text-gray-500">{req.category}</p>
                            <p className="text-sm text-gray-600">User: {req.user_name}</p>
                            <p className="text-xs text-gray-400">{new Date(req.date).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <Badge className="bg-green-100 text-green-700 border-green-300">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Approved
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card className="glass-effect border-blue-200 animate-fade-in">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center">
                  <Users className="w-6 h-6 mr-2 text-blue-600" />
                  User Management
                </CardTitle>
                <CardDescription>View all registered users</CardDescription>
              </CardHeader>
              <CardContent>
                {users.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No users registered yet</p>
                ) : (
                  <div className="space-y-3">
                    {users.map((user) => (
                      <div
                        key={user.id}
                        className="flex items-center justify-between p-4 bg-white rounded-lg border"
                        data-testid={`user-${user.id}`}
                      >
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                          <p className="text-xs text-gray-400">Joined: {new Date(user.created_at).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center space-x-2">
                            <Award className="w-5 h-5 text-green-600" />
                            <span className="text-xl font-bold text-green-700">{user.points}</span>
                          </div>
                          {user.certificate_status && (
                            <Badge className="mt-2 bg-purple-100 text-purple-700 border-purple-300">
                              Certificate Earned
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Request Detail Dialog */}
      {selectedRequest && (
        <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Review E-Waste Request</DialogTitle>
              <DialogDescription>Review the details and approve or reject</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <img
                src={selectedRequest.image_base64}
                alt={selectedRequest.item_name}
                className="w-full h-64 object-cover rounded-lg"
              />
              <div className="space-y-2">
                <div>
                  <span className="font-semibold">Item Name:</span> {selectedRequest.item_name}
                </div>
                <div>
                  <span className="font-semibold">Category:</span> {selectedRequest.category}
                </div>
                <div>
                  <span className="font-semibold">User:</span> {selectedRequest.user_name}
                </div>
                <div>
                  <span className="font-semibold">Location:</span> {selectedRequest.location}
                </div>
                <div>
                  <span className="font-semibold">Description:</span>
                  <p className="text-gray-600 mt-1">{selectedRequest.description}</p>
                </div>
                <div>
                  <span className="font-semibold">Submitted On:</span> {new Date(selectedRequest.date).toLocaleString()}
                </div>
              </div>
              <div className="flex space-x-3 pt-4">
                <Button
                  data-testid="approve-request-btn"
                  onClick={() => handleApproveReject(selectedRequest.id, 'approve')}
                  disabled={loading}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve (+10 Points)
                </Button>
                <Button
                  data-testid="reject-request-btn"
                  onClick={() => handleApproveReject(selectedRequest.id, 'reject')}
                  disabled={loading}
                  variant="destructive"
                  className="flex-1"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Reject
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default AdminDashboard;
