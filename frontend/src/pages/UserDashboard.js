import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Progress } from '../components/ui/progress';
import { Badge } from '../components/ui/badge';
import { Leaf, LogOut, Home, Upload, User, Award, Download, CheckCircle, Clock, XCircle } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const UserDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [requests, setRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('home');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    item_name: '',
    category: '',
    description: '',
    location: '',
    image: null
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/user/login');
      return;
    }
    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    fetchUserData(parsedUser.id);
    fetchRequests(parsedUser.id);
  }, [navigate]);

  const fetchUserData = async (userId) => {
    try {
      const response = await axios.get(`${API}/user/${userId}`);
      setUser(response.data);
      localStorage.setItem('user', JSON.stringify(response.data));
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const fetchRequests = async (userId) => {
    try {
      const response = await axios.get(`${API}/ewaste/user/${userId}`);
      setRequests(response.data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.image) {
      toast.error('Please upload an image');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API}/ewaste/submit?user_id=${user.id}`, {
        item_name: formData.item_name,
        category: formData.category,
        image_base64: formData.image,
        description: formData.description,
        location: formData.location
      });
      
      toast.success('E-waste request submitted successfully!');
      setFormData({
        item_name: '',
        category: '',
        description: '',
        location: '',
        image: null
      });
      document.getElementById('image-input').value = '';
      fetchRequests(user.id);
      setActiveTab('profile');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCertificate = async () => {
    try {
      const response = await axios.get(`${API}/certificate/generate/${user.id}`);
      const pdfBase64 = response.data.certificate_pdf;
      const filename = response.data.filename;
      
      // Convert base64 to blob and download
      const byteCharacters = atob(pdfBase64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      window.URL.revokeObjectURL(url);
      
      toast.success('Certificate downloaded successfully!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to download certificate');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
    toast.success('Logged out successfully');
  };

  if (!user) return null;

  const progressPercentage = (user.points / 100) * 100;
  const approvedCount = requests.filter(r => r.status === 'Approved').length;
  const pendingCount = requests.filter(r => r.status === 'Pending').length;
  const rejectedCount = requests.filter(r => r.status === 'Rejected').length;

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="glass-effect sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Leaf className="w-8 h-8 text-green-600" />
              <span className="text-2xl font-bold text-green-700">E-Cycle</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {user.name}</span>
              <Button
                data-testid="logout-btn"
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
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 mt-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-3 mb-8">
            <TabsTrigger data-testid="home-tab" value="home">
              <Home className="w-4 h-4 mr-2" />
              Home
            </TabsTrigger>
            <TabsTrigger data-testid="submit-tab" value="submit">
              <Upload className="w-4 h-4 mr-2" />
              Submit
            </TabsTrigger>
            <TabsTrigger data-testid="profile-tab" value="profile">
              <User className="w-4 h-4 mr-2" />
              Profile
            </TabsTrigger>
          </TabsList>

          {/* Home Tab */}
          <TabsContent value="home">
            <div className="space-y-6 animate-fade-in">
              <Card className="glass-effect border-green-200">
                <CardHeader>
                  <CardTitle className="text-2xl">Dashboard Overview</CardTitle>
                  <CardDescription>Track your environmental impact</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="text-center p-6 bg-green-50 rounded-xl">
                      <Award className="w-12 h-12 text-green-600 mx-auto mb-2" />
                      <div className="text-3xl font-bold text-green-700">{user.points}</div>
                      <div className="text-sm text-gray-600 mt-1">Total Points</div>
                    </div>
                    <div className="text-center p-6 bg-blue-50 rounded-xl">
                      <CheckCircle className="w-12 h-12 text-blue-600 mx-auto mb-2" />
                      <div className="text-3xl font-bold text-blue-700">{approvedCount}</div>
                      <div className="text-sm text-gray-600 mt-1">Approved</div>
                    </div>
                    <div className="text-center p-6 bg-yellow-50 rounded-xl">
                      <Clock className="w-12 h-12 text-yellow-600 mx-auto mb-2" />
                      <div className="text-3xl font-bold text-yellow-700">{pendingCount}</div>
                      <div className="text-sm text-gray-600 mt-1">Pending</div>
                    </div>
                  </div>

                  <div className="mt-8 p-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl">
                    <h3 className="text-lg font-semibold mb-2 text-gray-900">Environmental Impact</h3>
                    <p className="text-gray-600">
                      You've helped prevent approximately {approvedCount * 2} kg of e-waste from entering landfills!
                      Keep up the great work in protecting our environment.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Submit Tab */}
          <TabsContent value="submit">
            <Card className="glass-effect border-green-200 max-w-2xl mx-auto animate-fade-in">
              <CardHeader>
                <CardTitle className="text-2xl">Submit E-Waste Item</CardTitle>
                <CardDescription>Upload details of your electronic waste for recycling</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="item_name">Product Name</Label>
                    <Input
                      data-testid="item-name-input"
                      id="item_name"
                      placeholder="e.g., Old Laptop, Mobile Phone"
                      value={formData.item_name}
                      onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
                      required
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Input
                      data-testid="category-input"
                      id="category"
                      placeholder="e.g., Laptop, Mobile, TV, Printer"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      required
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="image-input">Upload Image</Label>
                    <Input
                      data-testid="image-input"
                      id="image-input"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      required
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      data-testid="description-input"
                      id="description"
                      placeholder="Describe the condition and any relevant details"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      required
                      className="mt-1 min-h-24"
                    />
                  </div>
                  <div>
                    <Label htmlFor="location">Pickup Location</Label>
                    <Input
                      data-testid="location-input"
                      id="location"
                      placeholder="Enter your address or location"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      required
                      className="mt-1"
                    />
                  </div>
                  <Button
                    data-testid="submit-ewaste-btn"
                    type="submit"
                    disabled={loading}
                    className="w-full bg-green-600 hover:bg-green-700 text-white btn-hover"
                  >
                    {loading ? 'Submitting...' : 'Submit E-Waste'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <div className="space-y-6 animate-fade-in">
              <Card className="glass-effect border-green-200">
                <CardHeader>
                  <CardTitle className="text-2xl">Profile & Rewards</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-semibold mb-2">Personal Information</h3>
                      <div className="space-y-2 text-sm">
                        <p><span className="text-gray-600">Name:</span> <span className="font-medium">{user.name}</span></p>
                        <p><span className="text-gray-600">Email:</span> <span className="font-medium">{user.email}</span></p>
                        <p><span className="text-gray-600">Member Since:</span> <span className="font-medium">{new Date(user.created_at).toLocaleDateString()}</span></p>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold mb-3">Certificate Progress</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Points Earned</span>
                          <span className="font-semibold">{user.points} / 100</span>
                        </div>
                        <Progress value={progressPercentage} className="h-3" />
                        <p className="text-xs text-gray-600">
                          {user.points < 100
                            ? `${100 - user.points} more points to unlock your certificate!`
                            : 'Congratulations! Your certificate is ready!'}
                        </p>
                      </div>
                    </div>

                    {user.certificate_status && (
                      <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border-2 border-green-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold text-green-800 flex items-center">
                              <Award className="w-5 h-5 mr-2" />
                              Certificate Unlocked!
                            </h3>
                            <p className="text-sm text-gray-600 mt-1">Download your E-Waste Smart Evangelist certificate</p>
                          </div>
                          <Button
                            data-testid="download-certificate-btn"
                            onClick={handleDownloadCertificate}
                            className="bg-green-600 hover:bg-green-700 text-white btn-hover"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </Button>
                        </div>
                      </div>
                    )}

                    {!user.certificate_status && (
                      <div className="p-6 bg-gray-50 rounded-xl border-2 border-gray-200">
                        <h3 className="font-semibold text-gray-500 flex items-center">
                          <Award className="w-5 h-5 mr-2 opacity-50" />
                          Certificate Locked
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                          Earn 100 points to unlock your certificate!
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-effect border-green-200">
                <CardHeader>
                  <CardTitle className="text-xl">Submission History</CardTitle>
                </CardHeader>
                <CardContent>
                  {requests.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">No submissions yet</p>
                  ) : (
                    <div className="space-y-3">
                      {requests.map((req) => (
                        <div key={req.id} className="flex items-center justify-between p-4 bg-white rounded-lg border">
                          <div className="flex items-center space-x-4">
                            <img
                              src={req.image_base64}
                              alt={req.item_name}
                              className="w-16 h-16 object-cover rounded"
                            />
                            <div>
                              <p className="font-medium">{req.item_name}</p>
                              <p className="text-sm text-gray-500">{req.category}</p>
                              <p className="text-xs text-gray-400">{new Date(req.date).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <Badge
                            data-testid={`status-${req.id}`}
                            variant={req.status === 'Approved' ? 'success' : req.status === 'Pending' ? 'warning' : 'destructive'}
                            className={
                              req.status === 'Approved'
                                ? 'bg-green-100 text-green-700 border-green-300'
                                : req.status === 'Pending'
                                ? 'bg-yellow-100 text-yellow-700 border-yellow-300'
                                : 'bg-red-100 text-red-700 border-red-300'
                            }
                          >
                            {req.status === 'Approved' && <CheckCircle className="w-3 h-3 mr-1" />}
                            {req.status === 'Pending' && <Clock className="w-3 h-3 mr-1" />}
                            {req.status === 'Rejected' && <XCircle className="w-3 h-3 mr-1" />}
                            {req.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default UserDashboard;