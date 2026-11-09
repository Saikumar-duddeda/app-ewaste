import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Leaf, Recycle, Award, Users, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-effect">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Leaf className="w-8 h-8 text-green-600" />
              <span className="text-2xl font-bold text-green-700">E-Cycle</span>
            </div>
            <div className="flex space-x-4">
              <Button
                data-testid="user-login-btn"
                variant="outline"
                onClick={() => navigate('/user/login')}
                className="border-green-600 text-green-700 hover:bg-green-50"
              >
                User Login
              </Button>
              <Button
                data-testid="admin-login-btn"
                onClick={() => navigate('/admin/login')}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                Admin
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center animate-fade-in">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6 animate-float">
              <Recycle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 mb-6">
              Smart E-Waste Collection
              <span className="block text-green-600 mt-2">& Reward Portal</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto mb-10">
              Turn your unused electronics into rewards while protecting our planet.
              Recycle responsibly and earn points for every contribution.
            </p>
            <Button
              data-testid="get-started-btn"
              size="lg"
              onClick={() => navigate('/user/register')}
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-6 text-lg rounded-full btn-hover"
            >
              Get Started
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-gray-900 mb-12">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="card-hover border-green-200">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-gray-900">Register</h3>
                <p className="text-gray-600">
                  Create your free account in seconds and join the green revolution.
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover border-green-200">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Recycle className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-gray-900">Submit E-Waste</h3>
                <p className="text-gray-600">
                  Upload details of your electronic waste items for responsible recycling.
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover border-green-200">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-gray-900">Earn Rewards</h3>
                <p className="text-gray-600">
                  Get 10 points per approved item and unlock certificates at 100 points.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Impact Section */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <div className="glass-effect rounded-3xl p-12">
            <Leaf className="w-16 h-16 text-green-600 mx-auto mb-6" />
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Make a Real Impact
            </h2>
            <p className="text-lg text-gray-600 mb-6">
              E-waste contains toxic materials that harm our environment. By recycling
              responsibly through E-Cycle, you're preventing pollution and conserving
              precious resources for future generations.
            </p>
            <div className="grid grid-cols-3 gap-6 mt-8">
              <div>
                <div className="text-4xl font-bold text-green-600 mb-2">100+</div>
                <div className="text-sm text-gray-600">Points = Certificate</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-green-600 mb-2">10</div>
                <div className="text-sm text-gray-600">Points per Item</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-green-600 mb-2">24/7</div>
                <div className="text-sm text-gray-600">Portal Access</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-green-900 text-white">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Leaf className="w-6 h-6" />
            <span className="text-xl font-bold">E-Cycle</span>
          </div>
          <p className="text-green-200">
            Smart E-Waste Collection & Reward Portal
          </p>
          <p className="text-green-300 mt-2 text-sm">
            © 2025 E-Cycle. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;