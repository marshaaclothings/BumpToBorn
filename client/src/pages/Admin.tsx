import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Mail, Phone, MessageSquare, LogOut } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import AdminLogin from '@/components/AdminLogin';
import PortfolioManager from '@/components/PortfolioManager';
import type { ContactSubmission } from '@shared/schema';

export default function Admin() {
  const [, setLocation] = useLocation();
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { toast } = useToast();
  const [emailTestResult, setEmailTestResult] = useState<{configured: boolean; message: string} | null>(null);

  // Check for existing auth token on component mount
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      setAdminToken(token);
      setIsAuthenticated(true);
    }
  }, []);

  // Fetch contact submissions (only when authenticated)
  const { data: submissions, isLoading, error, refetch } = useQuery({
    queryKey: ['contact-submissions'],
    queryFn: async () => {
      if (!adminToken) throw new Error('Not authenticated');
      
      const response = await fetch('/api/contact/submissions', {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      
      if (response.status === 401) {
        handleLogout();
        throw new Error('Authentication expired');
      }
      
      if (!response.ok) {
        throw new Error('Failed to fetch submissions');
      }
      
      return response.json() as Promise<ContactSubmission[]>;
    },
    enabled: isAuthenticated && !!adminToken,
  });

  // Handle successful authentication
  const handleAuthSuccess = (token: string) => {
    setAdminToken(token);
    setIsAuthenticated(true);
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setAdminToken(null);
    setIsAuthenticated(false);
    setEmailTestResult(null);
    toast({
      title: "Logged Out",
      description: "You have been logged out of the admin dashboard.",
    });
  };

  // Test email configuration
  const testEmailConfig = async () => {
    if (!adminToken) return;
    
    try {
      const response = await fetch('/api/test-email', {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      
      if (response.status === 401) {
        handleLogout();
        return;
      }
      
      const result = await response.json();
      setEmailTestResult(result);
    } catch (error) {
      setEmailTestResult({
        configured: false,
        message: 'Failed to test email configuration'
      });
    }
  };

  const getSessionTypeBadgeVariant = (sessionType: string) => {
    switch (sessionType.toLowerCase()) {
      case 'maternity':
        return 'default';
      case 'newborn':
        return 'secondary';
      case 'combo':
        return 'outline';
      default:
        return 'outline';
    }
  };

  // Show login form if not authenticated
  if (!isAuthenticated) {
    return <AdminLogin onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={() => setLocation('/')} size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-serif font-bold text-primary">Admin Dashboard</h1>
              <p className="text-muted-foreground">Manage your photography business</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Button onClick={testEmailConfig} variant="outline">
              Test Email Config
            </Button>
            <Button onClick={() => refetch()} variant="outline">
              Refresh Data
            </Button>
            <Button onClick={handleLogout} variant="outline">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>

        {/* Email Test Result */}
        {emailTestResult && (
          <Card className={`mb-6 ${emailTestResult.configured ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${emailTestResult.configured ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className={`font-medium ${emailTestResult.configured ? 'text-green-800' : 'text-red-800'}`}>
                  {emailTestResult.message}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Statistics */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Inquiries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">
                {submissions?.length || 0}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Today's Inquiries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">
                {submissions?.filter(s => {
                  const today = new Date();
                  const submissionDate = new Date(s.createdAt);
                  return submissionDate.toDateString() === today.toDateString();
                }).length || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Maternity Inquiries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">
                {submissions?.filter(s => s.sessionType.toLowerCase().includes('maternity')).length || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Newborn Inquiries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">
                {submissions?.filter(s => s.sessionType.toLowerCase().includes('newborn')).length || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Portfolio Management */}
        <PortfolioManager adminToken={adminToken || ''} />

        {/* Contact Submissions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-serif text-primary flex items-center space-x-2">
              <MessageSquare className="w-5 h-5" />
              <span>Recent Contact Submissions</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-muted-foreground">Loading submissions...</div>
              </div>
            ) : error ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-destructive">Error loading submissions: {error.message}</div>
              </div>
            ) : !submissions || submissions.length === 0 ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-muted-foreground">No contact submissions yet</div>
              </div>
            ) : (
              <div className="space-y-4">
                {submissions.map((submission) => (
                  <Card key={submission.id} className="hover-elevate">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="font-semibold text-foreground">{submission.name}</div>
                          <Badge variant={getSessionTypeBadgeVariant(submission.sessionType)}>
                            {submission.sessionType}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(submission.createdAt).toLocaleString()}
                        </div>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-4 mb-4">
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <Mail className="w-4 h-4" />
                          <span>{submission.email}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <Phone className="w-4 h-4" />
                          <span>{submission.phone}</span>
                        </div>
                      </div>
                      
                      <div className="border-t border-border pt-4">
                        <p className="text-foreground leading-relaxed">{submission.message}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}