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

interface InviteEmailProps {
  recipientName: string;
  senderName: string;
  personalizedMessage: string;
  callToAction?: string;
  replyToEmail: string;
}

export const InviteEmail = ({
  recipientName = 'Friend',
  senderName = 'Don Richards',
  personalizedMessage,
  callToAction = "Let's Connect!",
  replyToEmail,
}: InviteEmailProps) => {
  return (
    <Html>
      <Head />
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Heading style={headerTitle}>🌿 Personal Invitation</Heading>
            <Text style={headerSubtitle}>
              From {senderName}
            </Text>
          </Section>

          {/* Content */}
          <Section style={content}>
            <Heading style={greeting}>Dear {recipientName},</Heading>
            
            <Text style={paragraph}>
              I hope this message finds you well. I'm reaching out personally 
              because I believe there's a meaningful opportunity for us to connect.
            </Text>

            {/* Personalized Message Box */}
            <Section style={messageBox}>
              <Text style={messageContent}>{personalizedMessage}</Text>
            </Section>

            <Text style={paragraph}>
              I'd love to hear your thoughts and explore how we might collaborate 
              or support each other's work in the plant consciousness movement.
            </Text>

            {/* CTA Button */}
            <Section style={buttonContainer}>
              <Button 
                style={button} 
                href={`mailto:${replyToEmail}?subject=Re: Personal Invitation`}
              >
                {callToAction}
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
            EarthSong Movement - Awakening humanity's conscious relationship with plants
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default InviteEmail;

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
  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
  padding: '40px 20px',
  textAlign: 'center' as const,
};

const headerTitle = {
  color: '#ffffff',
  fontSize: '28px',
  fontWeight: '600',
  margin: '0',
};

const headerSubtitle = {
  color: '#ffffff',
  fontSize: '16px',
  margin: '10px 0 0 0',
  opacity: '0.9',
};

const content = {
  padding: '40px 20px',
};

const greeting = {
  color: '#1f2937',
  fontSize: '24px',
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
  borderLeft: '4px solid #10b981',
  padding: '20px',
  marginBottom: '20px',
  borderRadius: '0 8px 8px 0',
};

const messageContent = {
  color: '#4b5563',
  fontSize: '16px',
  lineHeight: '1.6',
  margin: '0',
  fontStyle: 'italic',
};

const buttonContainer = {
  textAlign: 'center' as const,
  margin: '30px 0',
};

const button = {
  backgroundColor: '#10b981',
  color: '#ffffff',
  fontSize: '16px',
  fontWeight: '600',
  textDecoration: 'none',
  padding: '15px 30px',
  borderRadius: '8px',
  display: 'inline-block',
};

const footer = {
  color: '#6b7280',
  fontSize: '14px',
  lineHeight: '1.6',
  textAlign: 'center' as const,
  marginTop: '30px',
};

const hr = {
  borderColor: '#e5e7eb',
  margin: '20px 0',
};

const footerText = {
  color: '#9ca3af',
  fontSize: '12px',
  textAlign: 'center' as const,
  padding: '20px',
  margin: '0',
};

