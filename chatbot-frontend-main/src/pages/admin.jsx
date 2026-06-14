import React, { useState, useEffect, useCallback } from 'react';
import axios from '@/api/axios';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Search, ArrowUpDown } from "lucide-react";
import debounce from 'lodash/debounce';
import AdminRoute from '@/components/auth/AdminRoute';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function AdminPageContent() {
  const [activeTab, setActiveTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [waitlist, setWaitlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalWaitlist, setTotalWaitlist] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState('');
  const [emailConfirmed, setEmailConfirmed] = useState(true);
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('DESC');
  const pageSize = 20;
  const { toast } = useToast();

  // Create a debounced search function
  const debouncedSearch = useCallback(
    debounce((value) => {
      setCurrentPage(1); // Reset to first page when searching
      setSearch(value);
    }, 300),
    []
  );

  // Update the search handler
  const handleSearch = (e) => {
    const value = e.target.value;
    setSearch(value); // Update input immediately
    debouncedSearch(value); // Debounce the actual search
  };

  const fetchUsers = async (page) => {
    try {
      setLoading(true);
      const response = await axios.get('/admin/users', {
        params: {
          page,
          limit: pageSize,
          search,
          emailConfirmed,
          sortBy,
          sortOrder
        }
      });

      const { users: fetchedUsers, total } = response.data;
      setUsers(fetchedUsers);
      setTotalUsers(total);
      setTotalPages(Math.ceil(total / pageSize));
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Error",
        description: "Failed to fetch users",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchWaitlist = async (page) => {
    try {
      setLoading(true);
      const response = await axios.get('/admin/waitlist', {
        params: {
          page,
          limit: pageSize,
          search,
          sortBy,
          sortOrder
        }
      });

      const { waitlist: fetchedWaitlist, total } = response.data;
      setWaitlist(fetchedWaitlist);
      setTotalWaitlist(total);
      setTotalPages(Math.ceil(total / pageSize));
    } catch (error) {
      console.error('Error fetching waitlist:', error);
      toast({
        title: "Error",
        description: "Failed to fetch waitlist",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers(currentPage);
    } else {
      fetchWaitlist(currentPage);
    }
  }, [currentPage, search, emailConfirmed, sortBy, sortOrder, activeTab]);

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(date);
  };

  return (
    <div className="h-screen overflow-hidden bg-gray-50">
      <div className="h-full overflow-y-auto">
        <div className="p-8">
          <Card className="flex flex-col shadow-lg">
            <CardHeader className="flex-none border-b bg-white">
              <CardTitle className="text-2xl font-semibold text-gray-800">Admin Dashboard</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col p-6">
              <Tabs defaultValue="users" value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-4">
                  <TabsTrigger value="users">Users</TabsTrigger>
                  <TabsTrigger value="waitlist">Waitlist</TabsTrigger>
                </TabsList>

                <TabsContent value="users">
                  {/* Existing Users Table Content */}
                  <div className="flex-none mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="md:col-span-2">
                        <Input
                          placeholder="Search by email or ID..."
                          value={search}
                          onChange={handleSearch}
                          className="w-full"
                          icon={<Search className="w-4 h-4" />}
                        />
                      </div>
                      <Select 
                        value={emailConfirmed === null ? 'all' : emailConfirmed.toString()} 
                        onValueChange={(value) => setEmailConfirmed(value === 'all' ? null : value === 'true')}
                        defaultValue="true"
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Email Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          <SelectItem value="true">Confirmed</SelectItem>
                          <SelectItem value="false">Not Confirmed</SelectItem>
                        </SelectContent>
                      </Select>
                      <div className="flex gap-2">
                        <Select value={sortBy} onValueChange={setSortBy} className="flex-1" defaultValue="created_at">
                          <SelectTrigger>
                            <SelectValue placeholder="Sort By" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="created_at">Created Date</SelectItem>
                            <SelectItem value="last_sign_in">Last Sign In</SelectItem>
                            <SelectItem value="email_confirmed_at">Email Confirmed Date</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          variant="outline"
                          onClick={() => setSortOrder(prev => prev === 'ASC' ? 'DESC' : 'ASC')}
                          className="px-3"
                        >
                          <ArrowUpDown className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col min-h-0 bg-white rounded-lg border">
                    <div className="flex-1 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 300px)' }}>
                      <Table>
                        <TableHeader className="sticky top-0 bg-gray-50 z-10">
                          <TableRow className="hover:bg-gray-50">
                            <TableHead className="font-semibold text-gray-700 w-[180px]">ID</TableHead>
                            <TableHead className="font-semibold text-gray-700">Email</TableHead>
                            <TableHead className="font-semibold text-gray-700 w-[200px]">Email Confirmed</TableHead>
                            <TableHead className="font-semibold text-gray-700 w-[200px]">Last Sign In</TableHead>
                            <TableHead className="font-semibold text-gray-700 w-[200px]">Created At</TableHead>
                            <TableHead className="font-semibold text-gray-700 w-[100px]">Role</TableHead>
                            <TableHead className="font-semibold text-gray-700 w-[100px]">Referrals</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {loading ? (
                            <TableRow>
                              <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                                Loading...
                              </TableCell>
                            </TableRow>
                          ) : users.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                                No users found
                              </TableCell>
                            </TableRow>
                          ) : (
                            users.map((user) => (
                              <TableRow key={user.id} className="hover:bg-gray-50">
                                <TableCell className="font-mono text-sm text-gray-600">{user.id}</TableCell>
                                <TableCell className="text-gray-700 font-medium">{user.email || 'No email'}</TableCell>
                                <TableCell className="text-gray-600">
                                  <div className="flex flex-col">
                                    <span>{formatDate(user.email_confirmed_at)}</span>
                                    {user.email_confirmed_at && (
                                      <span className="text-xs text-gray-400">
                                        {new Date(user.email_confirmed_at).toLocaleTimeString()}
                                      </span>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell className="text-gray-600">
                                  <div className="flex flex-col">
                                    <span>{formatDate(user.last_sign_in_at)}</span>
                                    {user.last_sign_in_at && (
                                      <span className="text-xs text-gray-400">
                                        {new Date(user.last_sign_in_at).toLocaleTimeString()}
                                      </span>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell className="text-gray-600">
                                  <div className="flex flex-col">
                                    <span>{formatDate(user.created_at)}</span>
                                    {user.created_at && (
                                      <span className="text-xs text-gray-400">
                                        {new Date(user.created_at).toLocaleTimeString()}
                                      </span>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  {user.is_super_admin ? (
                                    <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                                      Admin
                                    </span>
                                  ) : (
                                    <span className="px-2 py-1 bg-gray-50 text-gray-700 rounded-full text-xs font-medium">
                                      User
                                    </span>
                                  )}
                                </TableCell>
                                <TableCell className="text-center">
                                  <span className="px-2 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">
                                    {user.successful_referrals || 0}
                                  </span>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </div>

                  <div className="flex-none flex items-center justify-between mt-4 px-2">
                    <div className="text-sm text-gray-600">
                      {users.length > 0 ? (
                        <>
                          Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalUsers)} of {totalUsers} users
                        </>
                      ) : (
                        'No users found'
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-4"
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="px-4"
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="waitlist">
                  {/* Waitlist Table Content */}
                  <div className="flex-none mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2">
                        <Input
                          placeholder="Search by name, email or website..."
                          value={search}
                          onChange={handleSearch}
                          className="w-full"
                          icon={<Search className="w-4 h-4" />}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Select value={sortBy} onValueChange={setSortBy} className="flex-1" defaultValue="created_at">
                          <SelectTrigger>
                            <SelectValue placeholder="Sort By" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="created_at">Created Date</SelectItem>
                            <SelectItem value="name">Name</SelectItem>
                            <SelectItem value="email">Email</SelectItem>
                            <SelectItem value="website">Website</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          variant="outline"
                          onClick={() => setSortOrder(prev => prev === 'ASC' ? 'DESC' : 'ASC')}
                          className="px-3"
                        >
                          <ArrowUpDown className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col min-h-0 bg-white rounded-lg border">
                    <div className="flex-1 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 300px)' }}>
                      <Table>
                        <TableHeader className="sticky top-0 bg-gray-50 z-10">
                          <TableRow className="hover:bg-gray-50">
                            <TableHead className="font-semibold text-gray-700">Name</TableHead>
                            <TableHead className="font-semibold text-gray-700">Email</TableHead>
                            <TableHead className="font-semibold text-gray-700">Website</TableHead>
                            <TableHead className="font-semibold text-gray-700 w-[200px]">Created At</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {loading ? (
                            <TableRow>
                              <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                                Loading...
                              </TableCell>
                            </TableRow>
                          ) : waitlist.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                                No waitlist entries found
                              </TableCell>
                            </TableRow>
                          ) : (
                            waitlist.map((entry) => (
                              <TableRow key={entry.id} className="hover:bg-gray-50">
                                <TableCell className="text-gray-700 font-medium">{entry.name}</TableCell>
                                <TableCell className="text-gray-600">{entry.email}</TableCell>
                                <TableCell className="text-gray-600">
                                  <a 
                                    href={entry.website} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:text-blue-800 hover:underline"
                                  >
                                    {entry.website}
                                  </a>
                                </TableCell>
                                <TableCell className="text-gray-600">
                                  <div className="flex flex-col">
                                    <span>{formatDate(entry.created_at)}</span>
                                    {entry.created_at && (
                                      <span className="text-xs text-gray-400">
                                        {new Date(entry.created_at).toLocaleTimeString()}
                                      </span>
                                    )}
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </div>

                  <div className="flex-none flex items-center justify-between mt-4 px-2">
                    <div className="text-sm text-gray-600">
                      {waitlist.length > 0 ? (
                        <>
                          Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalWaitlist)} of {totalWaitlist} entries
                        </>
                      ) : (
                        'No waitlist entries found'
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-4"
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="px-4"
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <AdminRoute>
      <AdminPageContent />
    </AdminRoute>
  );
} 