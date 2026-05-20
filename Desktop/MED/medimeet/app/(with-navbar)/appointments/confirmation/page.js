'use client';
import { useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function ConfirmationPage() {
  const searchParams = useSearchParams();
  const doctor = searchParams.get('doctor');
  const date = searchParams.get('date');
  const time = searchParams.get('time');
  const appointmentId = searchParams.get('appointmentId');
  
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [appointmentDetails, setAppointmentDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading appointment details
    setTimeout(() => {
      setAppointmentDetails({
        id: appointmentId || 'apt_123',
        doctor: doctor || 'Dr. Sarah Johnson',
        date: date || new Date().toISOString(),
        time: time || '14:30',
        type: 'CONSULTATION',
        duration: '30 minutes',
        fee: 80,
        status: 'CONFIRMED'
      });
      setIsLoading(false);
    }, 1000);
  }, [appointmentId, doctor, date, time]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const handleSubmitReview = async () => {
    if (!reviewComment.trim()) {
      toast.error('Please provide a review comment');
      return;
    }

    setIsSubmittingReview(true);
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          doctorId: 'doctor_123', // This would come from the appointment details
          rating: reviewRating,
          comment: reviewComment,
        }),
      });

      if (response.ok) {
        toast.success('Review submitted successfully!');
        setIsReviewDialogOpen(false);
        setReviewComment('');
        setReviewRating(5);
      } else {
        throw new Error('Failed to submit review');
      }
    } catch (error) {
      toast.error('Failed to submit review. Please try again.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const addToCalendar = () => {
    const event = {
      title: `Appointment with ${appointmentDetails?.doctor}`,
      start: new Date(appointmentDetails?.date + 'T' + appointmentDetails?.time),
      end: new Date(new Date(appointmentDetails?.date + 'T' + appointmentDetails?.time).getTime() + 30 * 60000),
      description: 'Medical consultation appointment',
      location: 'MediMeet Virtual Clinic'
    };

    const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${event.start.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}/${event.end.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}&details=${encodeURIComponent(event.description)}&location=${encodeURIComponent(event.location)}`;
    
    window.open(calendarUrl, '_blank');
    toast.success('Added to Google Calendar!');
  };

  const downloadICS = () => {
    const event = {
      title: `Appointment with ${appointmentDetails?.doctor}`,
      start: new Date(appointmentDetails?.date + 'T' + appointmentDetails?.time),
      end: new Date(new Date(appointmentDetails?.date + 'T' + appointmentDetails?.time).getTime() + 30 * 60000),
      description: 'Medical consultation appointment',
      location: 'MediMeet Virtual Clinic'
    };

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `DTSTART:${event.start.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
      `DTEND:${event.end.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${event.description}`,
      `LOCATION:${event.location}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'appointment.ics';
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Calendar file downloaded!');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading appointment details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Link href="/" className="text-2xl font-bold text-indigo-600">MediMeet</Link>
              </div>
            </div>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <Link href="/" className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">
                  Home
                </Link>
                <Link href="/doctors" className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">
                  Doctors
                </Link>
                <Link href="/appointments" className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">
                  Appointments
                </Link>
                <Link href="/login" className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700">
                  Login
                </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Success Message */}
        <div className="text-center mb-8">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
            <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Appointment Confirmed!</h1>
          <p className="text-lg text-gray-600">
            Your appointment has been successfully booked. We've sent a confirmation email with all the details.
          </p>
          <Badge variant="secondary" className="mt-4">
            Appointment ID: {appointmentDetails?.id}
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Appointment Details */}
            <Card>
              <CardHeader>
                <CardTitle>Appointment Details</CardTitle>
                <CardDescription>Your scheduled consultation information</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Doctor</Label>
                      <p className="text-lg text-gray-900">{appointmentDetails?.doctor}</p>
                    </div>
                    
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Date</Label>
                      <p className="text-lg text-gray-900">{formatDate(appointmentDetails?.date)}</p>
                    </div>
                    
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Time</Label>
                      <p className="text-lg text-gray-900">{formatTime(appointmentDetails?.time)}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Appointment Type</Label>
                      <p className="text-lg text-gray-900">General Consultation</p>
                    </div>
                    
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Duration</Label>
                      <p className="text-lg text-gray-900">{appointmentDetails?.duration}</p>
                    </div>
                    
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Consultation Fee</Label>
                      <p className="text-lg text-gray-900">${appointmentDetails?.fee}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Next Steps */}
            <Card>
              <CardHeader>
                <CardTitle>What's Next?</CardTitle>
                <CardDescription>Follow these steps to prepare for your appointment</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-6 w-6 rounded-full bg-blue-100">
                        <span className="text-sm font-medium text-blue-600">1</span>
                      </div>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-gray-700">
                        <strong>Confirmation Email:</strong> Check your email for appointment details and any pre-appointment instructions.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-6 w-6 rounded-full bg-blue-100">
                        <span className="text-sm font-medium text-blue-600">2</span>
                      </div>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-gray-700">
                        <strong>Reminder Notifications:</strong> You'll receive SMS and email reminders 24 hours before your appointment.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-6 w-6 rounded-full bg-blue-100">
                        <span className="text-sm font-medium text-blue-600">3</span>
                      </div>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-gray-700">
                        <strong>Join Meeting:</strong> 5 minutes before your appointment, you can join the video consultation from your appointments page.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Important Notes */}
            <Card>
              <CardHeader>
                <CardTitle>Important Notes</CardTitle>
                <CardDescription>Please review these important details</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-start">
                    <span className="text-yellow-600 mr-2">•</span>
                    Please arrive 5 minutes before your scheduled appointment time
                  </li>
                  <li className="flex items-start">
                    <span className="text-yellow-600 mr-2">•</span>
                    Have your ID and insurance information ready if required
                  </li>
                  <li className="flex items-start">
                    <span className="text-yellow-600 mr-2">•</span>
                    For video consultations, ensure you have a stable internet connection
                  </li>
                  <li className="flex items-start">
                    <span className="text-yellow-600 mr-2">•</span>
                    You can reschedule or cancel your appointment up to 24 hours before the scheduled time
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  onClick={addToCalendar}
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Add to Google Calendar
                </Button>
                
                <Button 
                  onClick={downloadICS}
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Download Calendar File
                </Button>

                <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                      Leave a Review
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Review Your Experience</DialogTitle>
                      <DialogDescription>
                        Share your feedback about your appointment with {appointmentDetails?.doctor}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="rating">Rating</Label>
                        <Select value={reviewRating.toString()} onValueChange={(value) => setReviewRating(parseInt(value))}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="5">⭐⭐⭐⭐⭐ Excellent (5)</SelectItem>
                            <SelectItem value="4">⭐⭐⭐⭐ Very Good (4)</SelectItem>
                            <SelectItem value="3">⭐⭐⭐ Good (3)</SelectItem>
                            <SelectItem value="2">⭐⭐ Fair (2)</SelectItem>
                            <SelectItem value="1">⭐ Poor (1)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="comment">Comment</Label>
                        <Textarea
                          id="comment"
                          placeholder="Share your experience..."
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          rows={4}
                        />
                      </div>
                      <div className="flex justify-end space-x-2">
                        <Button variant="outline" onClick={() => setIsReviewDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleSubmitReview} disabled={isSubmittingReview}>
                          {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>

            {/* Support */}
            <Card>
              <CardHeader>
                <CardTitle>Need Help?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm">
                  <p className="font-medium mb-2">Contact Support:</p>
                  <p className="text-gray-600 mb-1">
                    <a href="mailto:support@medimeet.com" className="text-indigo-600 hover:text-indigo-500">
                      support@medimeet.com
                    </a>
                  </p>
                  <p className="text-gray-600">
                    <a href="tel:+1-555-123-4567" className="text-indigo-600 hover:text-indigo-500">
                      (555) 123-4567
                    </a>
                  </p>
                </div>
                <Separator />
                <div className="text-sm">
                  <p className="font-medium mb-2">Emergency:</p>
                  <p className="text-red-600 font-medium">Call 911 immediately</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mt-8">
          <Button asChild className="flex-1">
            <Link href="/appointments">
              <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              View My Appointments
            </Link>
          </Button>
          
          <Button asChild variant="outline" className="flex-1">
            <Link href="/doctors">
              <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Book Another Appointment
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
} 