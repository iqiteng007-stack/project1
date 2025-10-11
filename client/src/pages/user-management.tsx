import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Users, 
  Search, 
  Shield, 
  Crown,
  Stethoscope,
  User as UserIcon,
  Check,
  X,
  KeyRound
} from "lucide-react";
import type { User } from "@shared/schema";

export default function UserManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [resetPasswordDialog, setResetPasswordDialog] = useState<{ open: boolean; userId: string; userName: string }>({
    open: false,
    userId: "",
    userName: ""
  });
  const [newPassword, setNewPassword] = useState("");
  const [resetLinkDialog, setResetLinkDialog] = useState<{ open: boolean; userId: string; userName: string; resetLink: string }>({
    open: false,
    userId: "",
    userName: "",
    resetLink: ""
  });

  const { data: users = [], isLoading } = useQuery<User[]>({
    queryKey: ["/api/users"],
    enabled: user?.role === 'super_admin',
  });

  const approveMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await apiRequest("PATCH", `/api/users/${userId}/approve`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "User approved",
        description: "User has been approved and can now access the system.",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Approval failed",
        description: error.message || "Failed to approve user",
      });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ userId, isActive }: { userId: string; isActive: boolean }) => {
      const res = await apiRequest("PATCH", `/api/users/${userId}/toggle-active`, { isActive });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "User status updated",
        description: "User active status has been updated.",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Update failed",
        description: error.message || "Failed to update user status",
      });
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async ({ userId, newPassword }: { userId: string; newPassword: string }) => {
      const res = await apiRequest("POST", `/api/users/${userId}/reset-password`, { newPassword });
      return res.json();
    },
    onSuccess: () => {
      setResetPasswordDialog({ open: false, userId: "", userName: "" });
      setNewPassword("");
      toast({
        title: "Password reset successful",
        description: "User password has been reset successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Password reset failed",
        description: error.message || "Failed to reset user password",
      });
    },
  });

  const generateResetLinkMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await apiRequest("POST", `/api/users/${userId}/generate-reset-link`);
      return res.json();
    },
    onSuccess: (data, userId) => {
      const user = users.find(u => u.id === userId);
      setResetLinkDialog({
        open: true,
        userId,
        userName: user ? `${user.firstName} ${user.lastName}` : "",
        resetLink: data.resetLink
      });
      toast({
        title: "Reset link generated",
        description: "You can now share this reset link with the user.",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Failed to generate reset link",
        description: error.message || "An error occurred",
      });
    },
  });

  const handleResetPassword = () => {
    if (newPassword.length < 6) {
      toast({
        variant: "destructive",
        title: "Invalid password",
        description: "Password must be at least 6 characters long",
      });
      return;
    }
    resetPasswordMutation.mutate({ userId: resetPasswordDialog.userId, newPassword });
  };

  const copyResetLink = () => {
    navigator.clipboard.writeText(resetLinkDialog.resetLink);
    toast({
      title: "Link copied",
      description: "Reset link copied to clipboard",
    });
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'super_admin': return <Crown className="h-4 w-4" />;
      case 'doctor': return <Stethoscope className="h-4 w-4" />;
      case 'user': return <UserIcon className="h-4 w-4" />;
      default: return <UserIcon className="h-4 w-4" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'super_admin': return 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300';
      case 'doctor': return 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300';
      case 'user': return 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'super_admin': return 'Super Admin';
      case 'doctor': return 'Doctor';
      case 'user': return 'Executive';
      default: return 'Unknown';
    }
  };

  if (user?.role !== 'super_admin') {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Access Restricted</h3>
              <p className="text-muted-foreground">
                User management is only available for super administrators.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         u.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = !roleFilter || roleFilter === 'all' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'pending' && !u.isApproved) ||
                         (statusFilter === 'approved' && u.isApproved);
    return matchesSearch && matchesRole && matchesStatus;
  });

  const pendingCount = users.filter(u => !u.isApproved).length;
  const activeCount = users.filter(u => u.isActive && u.isApproved).length;

  return (
    <div className="p-6" data-testid="user-management-view">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold mb-2">User Management</h1>
            <p className="text-muted-foreground">Manage system users and their permissions</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="total-users-count">{users.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600" data-testid="active-users-count">{activeCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600" data-testid="pending-users-count">{pendingCount}</div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-users"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full md:w-48" data-testid="select-role-filter">
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="super_admin">Super Admin</SelectItem>
                <SelectItem value="doctor">Doctor</SelectItem>
                <SelectItem value="user">Executive</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48" data-testid="select-status-filter">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="pending">Pending Approval</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading users...</div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No users found</div>
          ) : (
            <div className="space-y-4">
              {filteredUsers.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                  data-testid={`user-row-${u.id}`}
                >
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      {getRoleIcon(u.role)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium" data-testid={`user-name-${u.id}`}>
                          {u.firstName} {u.lastName}
                        </h4>
                        {!u.isApproved && (
                          <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                            Pending Approval
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground" data-testid={`user-email-${u.id}`}>
                        {u.email}
                      </p>
                    </div>
                    <Badge className={getRoleColor(u.role)} data-testid={`user-role-${u.id}`}>
                      {getRoleLabel(u.role)}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    {!u.isApproved && u.role !== 'super_admin' && (
                      <Button
                        size="sm"
                        onClick={() => approveMutation.mutate(u.id)}
                        disabled={approveMutation.isPending}
                        data-testid={`button-approve-${u.id}`}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                    )}
                    {u.role !== 'super_admin' && u.isApproved && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Active</span>
                        <Switch
                          checked={u.isActive}
                          onCheckedChange={(checked) =>
                            toggleActiveMutation.mutate({ userId: u.id, isActive: checked })
                          }
                          disabled={toggleActiveMutation.isPending}
                          data-testid={`switch-active-${u.id}`}
                        />
                      </div>
                    )}
                    {u.role === 'doctor' && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => generateResetLinkMutation.mutate(u.id)}
                          disabled={generateResetLinkMutation.isPending}
                          data-testid={`button-generate-reset-link-${u.id}`}
                          title="Generate reset link for user"
                        >
                          <KeyRound className="h-4 w-4 mr-1" />
                          Generate Link
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setResetPasswordDialog({ 
                            open: true, 
                            userId: u.id, 
                            userName: `${u.firstName} ${u.lastName}` 
                          })}
                          data-testid={`button-set-password-${u.id}`}
                          title="Set password directly"
                        >
                          <KeyRound className="h-4 w-4 mr-1" />
                          Set Password
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={resetPasswordDialog.open} onOpenChange={(open) => {
        if (!open) {
          setResetPasswordDialog({ open: false, userId: "", userName: "" });
          setNewPassword("");
        }
      }}>
        <DialogContent data-testid="dialog-reset-password">
          <DialogHeader>
            <DialogTitle>Set Password</DialogTitle>
            <DialogDescription>
              Set a new password for {resetPasswordDialog.userName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input
                id="new-password"
                type="password"
                placeholder="Enter new password (min 6 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                data-testid="input-new-password-admin"
              />
              <p className="text-sm text-muted-foreground">
                Password must be at least 6 characters long
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setResetPasswordDialog({ open: false, userId: "", userName: "" });
                setNewPassword("");
              }}
              data-testid="button-cancel-reset"
            >
              Cancel
            </Button>
            <Button
              onClick={handleResetPassword}
              disabled={resetPasswordMutation.isPending}
              data-testid="button-confirm-reset"
            >
              {resetPasswordMutation.isPending ? "Setting..." : "Set Password"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={resetLinkDialog.open} onOpenChange={(open) => {
        if (!open) {
          setResetLinkDialog({ open: false, userId: "", userName: "", resetLink: "" });
        }
      }}>
        <DialogContent data-testid="dialog-reset-link">
          <DialogHeader>
            <DialogTitle>Password Reset Link</DialogTitle>
            <DialogDescription>
              Share this secure link with {resetLinkDialog.userName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Reset Link (Expires in 1 hour)</Label>
              <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-md break-all text-sm font-mono">
                {resetLinkDialog.resetLink}
              </div>
              <Button
                onClick={copyResetLink}
                variant="outline"
                className="w-full"
                data-testid="button-copy-reset-link"
              >
                Copy Link
              </Button>
            </div>
            <div className="text-sm text-muted-foreground">
              <p className="mb-2">⚠️ Important:</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>This link expires in 1 hour</li>
                <li>Share securely with the user</li>
                <li>The link can only be used once</li>
              </ul>
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={() => {
                setResetLinkDialog({ open: false, userId: "", userName: "", resetLink: "" });
              }}
              data-testid="button-close-reset-link"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
