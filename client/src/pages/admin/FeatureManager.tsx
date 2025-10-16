import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, ToggleLeft, Settings as SettingsIcon, CheckCircle, XCircle } from "lucide-react";
import { useLocation } from "wouter";

const settingsSchema = z.object({
  sessionTimeout: z.number().int().positive(),
  passwordMinLength: z.number().int().min(6),
  requireBMDC: z.boolean(),
  requireMobileVerification: z.boolean(),
  autoLogoutEnabled: z.boolean(),
  defaultPageSize: z.number().int().positive()
});

type Settings = z.infer<typeof settingsSchema>;

interface Feature {
  id: string;
  name: string;
  enabled: boolean;
  description: string;
  [key: string]: any;
}

export default function FeatureManager() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: features = [], isLoading: featuresLoading } = useQuery<Feature[]>({
    queryKey: ["/api/features"],
  });

  const { data: settings, isLoading: settingsLoading } = useQuery<Settings>({
    queryKey: ["/api/settings"],
  });

  const form = useForm<Settings>({
    resolver: zodResolver(settingsSchema),
    values: settings || {
      sessionTimeout: 1800000,
      passwordMinLength: 6,
      requireBMDC: true,
      requireMobileVerification: false,
      autoLogoutEnabled: true,
      defaultPageSize: 10
    }
  });

  const toggleFeatureMutation = useMutation({
    mutationFn: async ({ id, enabled }: { id: string; enabled: boolean }) => {
      const res = await apiRequest("PUT", `/api/features/${id}`, { enabled });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/features"] });
      toast({ title: "Success", description: "Feature updated successfully" });
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Error", description: error.message || "Failed to update feature" });
    }
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: Settings) => {
      const res = await apiRequest("PUT", "/api/settings", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ title: "Success", description: "Settings updated successfully" });
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Error", description: error.message || "Failed to update settings" });
    }
  });

  const onSubmit = (data: Settings) => {
    updateSettingsMutation.mutate(data);
  };

  return (
    <div className="container mx-auto p-8 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/admin")} data-testid="button-back">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2" data-testid="heading-features">
            <ToggleLeft className="h-8 w-8" />
            Features & Settings
          </h1>
          <p className="text-muted-foreground mt-1">Manage feature flags and system configuration</p>
        </div>
      </div>

      <Tabs defaultValue="features" className="space-y-6">
        <TabsList>
          <TabsTrigger value="features" data-testid="tab-features">Features</TabsTrigger>
          <TabsTrigger value="settings" data-testid="tab-settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="features" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Feature Flags</CardTitle>
              <CardDescription>Enable or disable system features</CardDescription>
            </CardHeader>
            <CardContent>
              {featuresLoading ? (
                <p className="text-center py-8 text-muted-foreground">Loading features...</p>
              ) : features.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No features found.</p>
              ) : (
                <div className="space-y-4">
                  {features.map((feature, index) => (
                    <div key={feature.id}>
                      {index > 0 && <Separator className="my-4" />}
                      <div className="flex items-start justify-between gap-4" data-testid={`feature-${feature.id}`}>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium">{feature.name}</h3>
                            <Badge variant={feature.enabled ? "default" : "secondary"} className="gap-1">
                              {feature.enabled ? (
                                <><CheckCircle className="h-3 w-3" /> Enabled</>
                              ) : (
                                <><XCircle className="h-3 w-3" /> Disabled</>
                              )}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{feature.description}</p>
                          <p className="text-xs font-mono text-muted-foreground">ID: {feature.id}</p>
                          {feature.maxFileSize && (
                            <p className="text-xs text-muted-foreground">
                              Max file size: {(feature.maxFileSize / 1024 / 1024).toFixed(1)} MB
                            </p>
                          )}
                          {feature.roles && (
                            <div className="flex gap-1 mt-2">
                              {feature.roles.map((role: any) => (
                                <Badge key={role.id} variant="outline" className="text-xs">
                                  {role.name}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                        <Switch
                          checked={feature.enabled}
                          onCheckedChange={(enabled) => toggleFeatureMutation.mutate({ id: feature.id, enabled })}
                          disabled={toggleFeatureMutation.isPending}
                          data-testid={`toggle-${feature.id}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SettingsIcon className="h-5 w-5" />
                System Settings
              </CardTitle>
              <CardDescription>Configure global system parameters</CardDescription>
            </CardHeader>
            <CardContent>
              {settingsLoading ? (
                <p className="text-center py-8 text-muted-foreground">Loading settings...</p>
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="sessionTimeout"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Session Timeout (ms)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                {...field} 
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                                data-testid="input-session-timeout"
                              />
                            </FormControl>
                            <FormDescription>
                              Time in milliseconds before auto-logout (default: 1800000 = 30 min)
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="passwordMinLength"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Minimum Password Length</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                {...field} 
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                                data-testid="input-password-min-length"
                              />
                            </FormControl>
                            <FormDescription>Minimum characters required for passwords</FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="defaultPageSize"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Default Page Size</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                {...field} 
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                                data-testid="input-default-page-size"
                              />
                            </FormControl>
                            <FormDescription>Default number of items per page in lists</FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Feature Requirements</h3>
                      
                      <FormField
                        control={form.control}
                        name="requireBMDC"
                        render={({ field }) => (
                          <FormItem className="flex items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Require BMDC Registration</FormLabel>
                              <FormDescription>
                                Doctors must provide BMDC registration number
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="toggle-require-bmdc"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="requireMobileVerification"
                        render={({ field }) => (
                          <FormItem className="flex items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Require Mobile Verification</FormLabel>
                              <FormDescription>
                                Users must verify their mobile number
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="toggle-require-mobile"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="autoLogoutEnabled"
                        render={({ field }) => (
                          <FormItem className="flex items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Auto-Logout Enabled</FormLabel>
                              <FormDescription>
                                Automatically logout users after session timeout
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="toggle-auto-logout"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="flex gap-2 pt-4">
                      <Button 
                        type="submit" 
                        disabled={updateSettingsMutation.isPending}
                        data-testid="button-save-settings"
                      >
                        Save Settings
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => form.reset()}
                        data-testid="button-reset"
                      >
                        Reset
                      </Button>
                    </div>
                  </form>
                </Form>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
