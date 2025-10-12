import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Heading,
  Text,
  Button,
  Hr,
} from '@react-email/components';
import * as React from 'react';

interface FollowUpEmailProps {
  recipientName: string;
  senderName: string;
  followUpMessage: string;
  followUpNumber: number; // 1, 2, 3, etc.
  originalSubject?: string;
  replyToEmail: string;
}

export const FollowUpEmail = ({
  recipientName = 'Friend',
  senderName = 'Don Richards',
  followUpMessage,
  followUpNumber = 1,
  originalSubject = 'Personal Invitation',
  replyToEmail,
}: FollowUpEmailProps) => {
  return (
    <Html>
      <Head />
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Heading style={headerTitle}>🌿 Following Up</Heading>
            <Text style={headerSubtitle}>
              Continuing our conversation
            </Text>
          </Section>

          {/* Content */}
          <Section style={content}>
            <Heading style={greeting}>Hello {recipientName},</Heading>
            
            <Text style={paragraph}>
              I hope you're doing well! I wanted to follow up on my previous message 
              about {originalSubject.toLowerCase()}.
            </Text>

            {/* Follow-up Message Box */}
            <Section style={messageBox}>
              <Text style={messageContent}>{followUpMessage}</Text>
            </Section>

            <Text style={paragraph}>
              I understand how busy you must be, and I truly appreciate any time 
              you might have to consider this. No pressure at all—just wanted to 
              ensure my message reached you.
            </Text>

            {/* CTA Button */}
            <Section style={buttonContainer}>
              <Button 
                style={button} 
                href={`mailto:${replyToEmail}?subject=Re: ${originalSubject}`}
              >
                Reply Here
              </Button>
            </Section>

            <Text style={footer}>
              With gratitude,<br />
              {senderName}
            </Text>
          </Section>

          {/* Footer */}
          <Hr style={hr} />
          <Text style={footerText}>
            EarthSong Movement - Plant consciousness and connection
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default FollowUpEmail;

// Styles
const main = {
  backgroundColor: '#f8f9fa',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  marginTop: '20px',
  padding: '0',
  maxWidth: '600px',
  borderRadius: '8px',
  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
  overflow: 'hidden',
};

const header = {
  background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
  padding: '30px 20px',
  textAlign: 'center' as const,
};

const headerTitle = {
  color: '#ffffff',
  fontSize: '24px',
  fontWeight: '600',
  margin: '0',
};

const headerSubtitle = {
  color: '#ffffff',
  fontSize: '14px',
  margin: '10px 0 0 0',
  opacity: '0.9',
};

const content = {
  padding: '30px 20px',
};

const greeting = {
  color: '#1f2937',
  fontSize: '22px',
  fontWeight: '600',
  margin: '0 0 20px 0',
};

const paragraph = {
  color: '#4b5563',
  fontSize: '16px',
  lineHeight: '1.6',
  margin: '0 0 20px 0',
};

const messageBox = {
  backgroundColor: '#f3f4f6',
  borderLeft: '4px solid #8b5cf6',
  padding: '20px',
  marginBottom: '25px',
  borderRadius: '0 8px 8px 0',
};

const messageContent = {
  color: '#4b5563',
  fontSize: '15px',
  lineHeight: '1.6',
  margin: '0',
};

const buttonContainer = {
  textAlign: 'center' as const,
  margin: '25px 0',
};

const button = {
  backgroundColor: '#8b5cf6',
  color: '#ffffff',
  fontSize: '15px',
  fontWeight: '600',
  textDecoration: 'none',
  padding: '12px 25px',
  borderRadius: '6px',
  display: 'inline-block',
};

const footer = {
  color: '#6b7280',
  fontSize: '14px',
  lineHeight: '1.6',
  textAlign: 'center' as const,
  marginTop: '25px',
};

const hr = {
  borderColor: '#e5e7eb',
  margin: '20px 0',
};

const footerText = {
  color: '#9ca3af',
  fontSize: '11px',
  textAlign: 'center' as const,
  padding: '15px',
  margin: '0',
};

