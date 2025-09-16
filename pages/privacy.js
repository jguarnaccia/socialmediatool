import React from 'react';
import { Shield, Lock, Eye, Database, Globe, Mail } from 'lucide-react';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center">
              <Shield className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Privacy Policy</h1>
          <p className="text-xl text-gray-600">Social Media Scheduler Platform</p>
          <p className="text-sm text-gray-500 mt-2">Last updated: {new Date().toLocaleDateString()}</p>
        </div>

        {/* Content */}
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-8">
          
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
              <Eye className="w-6 h-6 mr-2 text-green-600" />
              1. Information We Collect
            </h2>
            <div className="text-gray-700 space-y-4">
              <p><strong>Account Information:</strong></p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Social media account usernames and profile information</li>
                <li>OAuth tokens for connected platforms (encrypted)</li>
                <li>Content you create and schedule through our platform</li>
                <li>Usage analytics and performance metrics</li>
              </ul>
              
              <p><strong>Technical Information:</strong></p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>IP address and browser information</li>
                <li>Device information and operating system</li>
                <li>Log data and error reports</li>
                <li>Cookies and session data</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
              <Database className="w-6 h-6 mr-2 text-green-600" />
              2. How We Use Your Information
            </h2>
            <div className="text-gray-700 space-y-4">
              <p>We use your information solely to provide and improve our social media scheduling service:</p>
              
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li><strong>Content Publishing:</strong> Post your scheduled content to connected social media platforms</li>
                <li><strong>Account Management:</strong> Maintain secure connections to your social media accounts</li>
                <li><strong>Analytics:</strong> Provide performance insights and scheduling recommendations</li>
                <li><strong>Platform Functionality:</strong> Enable features like visual calendars, post creation, and account management</li>
                <li><strong>Service Improvement:</strong> Analyze usage patterns to enhance user experience</li>
                <li><strong>Security:</strong> Detect and prevent unauthorized access or abuse</li>
                <li><strong>Communication:</strong> Send important service updates and notifications</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
              <Lock className="w-6 h-6 mr-2 text-green-600" />
              3. Data Protection & Security
            </h2>
            <div className="text-gray-700 space-y-4">
              <p><strong>Encryption:</strong> All OAuth tokens and sensitive data are encrypted using AES-256 encryption before storage.</p>
              
              <p><strong>Access Control:</strong> Your data is isolated per user account with strict access controls.</p>
              
              <p><strong>Secure Transmission:</strong> All data transmission uses HTTPS encryption.</p>
              
              <p><strong>Token Management:</strong> Social media access tokens are stored securely and automatically refreshed when possible.</p>
              
              <p><strong>Data Minimization:</strong> We only collect and store data necessary for service functionality.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
              <Globe className="w-6 h-6 mr-2 text-green-600" />
              4. Third-Party Platform Integration
            </h2>
            <div className="text-gray-700 space-y-4">
              <p>Our service integrates with the following social media platforms via their official APIs:</p>
              
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li><strong>Instagram Business:</strong> Via Facebook Graph API</li>
                <li><strong>Facebook Pages:</strong> Via Facebook Graph API</li>
                <li><strong>TikTok for Business:</strong> Via TikTok for Developers API</li>
                <li><strong>LinkedIn:</strong> Via LinkedIn Marketing API</li>
                <li><strong>YouTube:</strong> Via YouTube Data API</li>
              </ul>
              
              <p className="mt-4">
                <strong>Data Sharing:</strong> We only share the minimum necessary data with these platforms to publish your content. We do not sell or share your data with third parties for marketing purposes.
              </p>
              
              <p>
                <strong>Platform Policies:</strong> Your use of connected platforms remains subject to their respective privacy policies and terms of service.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Data Retention</h2>
            <div className="text-gray-700 space-y-4">
              <p><strong>Account Data:</strong> Stored while your account is active and for 30 days after deactivation.</p>
              
              <p><strong>Content Data:</strong> Scheduled and posted content is retained for analytics purposes for up to 2 years unless you request deletion.</p>
              
              <p><strong>OAuth Tokens:</strong> Automatically removed when accounts are disconnected or tokens expire.</p>
              
              <p><strong>Log Data:</strong> Technical logs are retained for 90 days for security and debugging purposes.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Your Rights</h2>
            <div className="text-gray-700 space-y-4">
              <p>You have the right to:</p>
              
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li><strong>Access:</strong> Request a copy of your personal data</li>
                <li><strong>Correction:</strong> Update or correct your information</li>
                <li><strong>Deletion:</strong> Request deletion of your account and data</li>
                <li><strong>Portability:</strong> Export your scheduled content and analytics data</li>
                <li><strong>Disconnection:</strong> Remove social media account connections at any time</li>
                <li><strong>Opt-out:</strong> Unsubscribe from marketing communications</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
              <Mail className="w-6 h-6 mr-2 text-green-600" />
              7. Contact Information
            </h2>
            <div className="text-gray-700">
              <p>For questions about this Privacy Policy or our data practices:</p>
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <p><strong>Privacy Officer:</strong> privacy@socialmediascheduler.app</p>
                <p><strong>General Support:</strong> support@socialmediascheduler.app</p>
                <p><strong>Business Address:</strong> [Your Business Address]</p>
                <p><strong>Response Time:</strong> We respond to privacy inquiries within 48 hours</p>
              </div>
            </div>
          </section>

        </div>

        {/* Footer */}
        <div className="text-center mt-12">
          <p className="text-gray-500">
            © {new Date().getFullYear()} Social Media Scheduler. All rights reserved.
          </p>
          <div className="flex justify-center space-x-6 mt-4">
            <a href="/terms" className="text-green-600 hover:text-green-700 transition-colors">
              Terms of Service
            </a>
            <a href="/" className="text-green-600 hover:text-green-700 transition-colors">
              Back to Scheduler
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}