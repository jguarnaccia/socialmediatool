import React from 'react';
import { Calendar, Shield, Users, Settings } from 'lucide-react';

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
              <Calendar className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Terms of Service</h1>
          <p className="text-xl text-gray-600">Social Media Scheduler Platform</p>
          <p className="text-sm text-gray-500 mt-2">Last updated: {new Date().toLocaleDateString()}</p>
        </div>

        {/* Content */}
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-8">
          
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
              <Shield className="w-6 h-6 mr-2 text-blue-600" />
              1. Acceptance of Terms
            </h2>
            <p className="text-gray-700 leading-relaxed">
              By accessing and using our Social Media Scheduler platform ("Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
              <Users className="w-6 h-6 mr-2 text-blue-600" />
              2. Use License
            </h2>
            <div className="text-gray-700 space-y-4">
              <p>Permission is granted to temporarily access and use our Social Media Scheduler for personal and commercial social media management purposes. This license shall automatically terminate if you violate any of these restrictions.</p>
              
              <p><strong>You may not:</strong></p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Use the service for any unlawful purpose or spam</li>
                <li>Attempt to gain unauthorized access to other users' accounts</li>
                <li>Reverse engineer or attempt to extract source code</li>
                <li>Use the service to violate any social media platform's terms</li>
                <li>Share login credentials with unauthorized parties</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
              <Settings className="w-6 h-6 mr-2 text-blue-600" />
              3. Service Description
            </h2>
            <div className="text-gray-700 space-y-4">
              <p>Our Social Media Scheduler provides:</p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Multi-platform social media account connections (Instagram, Facebook, TikTok, LinkedIn, YouTube)</li>
                <li>Content scheduling and publishing capabilities</li>
                <li>Social media analytics and performance tracking</li>
                <li>Visual content calendar management</li>
                <li>Post creation and editing tools</li>
              </ul>
              
              <p>We integrate with third-party social media platforms via their official APIs. Your use of these integrations is also subject to the respective platforms' terms of service.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Account Security</h2>
            <div className="text-gray-700 space-y-4">
              <p>You are responsible for maintaining the confidentiality of your account credentials. You agree to:</p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Use strong, unique passwords</li>
                <li>Keep your login information secure</li>
                <li>Notify us immediately of any unauthorized access</li>
                <li>Accept responsibility for all activities under your account</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Content and Data</h2>
            <div className="text-gray-700 space-y-4">
              <p><strong>Your Content:</strong> You retain ownership of all content you create and schedule through our service. You grant us a limited license to process, store, and publish your content as necessary to provide the service.</p>
              
              <p><strong>Social Media Data:</strong> We access your connected social media accounts only as necessary to provide scheduling and analytics services. We do not claim ownership of your social media accounts or followers.</p>
              
              <p><strong>Data Security:</strong> We implement industry-standard security measures including token encryption and secure API handling.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Third-Party Integrations</h2>
            <div className="text-gray-700 space-y-4">
              <p>Our service integrates with:</p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Instagram Business API (via Facebook)</li>
                <li>Facebook Pages API</li>
                <li>TikTok for Business API</li>
                <li>LinkedIn Company Pages API</li>
                <li>YouTube Data API</li>
              </ul>
              
              <p>Your use of these integrations is subject to each platform's respective terms of service and API policies. We are not responsible for changes to third-party APIs or platform policies.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Limitation of Liability</h2>
            <p className="text-gray-700 leading-relaxed">
              Our service is provided "as is" without any warranty. We shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the service, including but not limited to lost profits, data, or business opportunities.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Service Availability</h2>
            <div className="text-gray-700 space-y-4">
              <p>We strive to maintain high service availability but do not guarantee uninterrupted access. We reserve the right to:</p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Perform scheduled maintenance</li>
                <li>Update features and functionality</li>
                <li>Suspend service for security or technical reasons</li>
                <li>Terminate accounts that violate these terms</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. Contact Information</h2>
            <div className="text-gray-700">
              <p>For questions about these Terms of Service, please contact us at:</p>
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <p><strong>Email:</strong> support@socialmediascheduler.app</p>
                <p><strong>Business Address:</strong> [Your Business Address]</p>
                <p><strong>Support Hours:</strong> Monday-Friday, 9 AM - 5 PM EST</p>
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
            <a href="/privacy" className="text-blue-600 hover:text-blue-700 transition-colors">
              Privacy Policy
            </a>
            <a href="/" className="text-blue-600 hover:text-blue-700 transition-colors">
              Back to Scheduler
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}