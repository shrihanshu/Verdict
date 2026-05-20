"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const appointmentTypes = [
  { id: "CONSULTATION", name: "General Consultation", duration: "30 min", price: 80 },
  { id: "FOLLOW_UP", name: "Follow-up Visit", duration: "20 min", price: 60 },
  { id: "EMERGENCY", name: "Emergency Visit", duration: "45 min", price: 120 },
  { id: "SPECIALIST", name: "Specialist Consultation", duration: "60 min", price: 150 },
];

export default function BookAppointmentPage() {
  const params = useParams();
  const router = useRouter();
  const doctorId = params.id;
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/doctors/${doctorId}`)
      .then((res) => res.json())
      .then((data) => {
        setDoctor(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load doctor");
        setLoading(false);
      });
  }, [doctorId]);

  // For demo, generate slots for the next 3 days, 9am-5pm
  const getAvailableSlots = () => {
    if (!doctor) return [];
    const slots = [];
    const today = new Date();
    for (let d = 0; d < 3; d++) {
      const date = new Date(today);
      date.setDate(today.getDate() + d);
      const dateStr = date.toISOString().slice(0, 10);
      for (let h = 9; h <= 16; h++) {
        slots.push({ date: dateStr, time: `${h.toString().padStart(2, "0")}:00` });
      }
    }
    return slots;
  };
  const allSlots = getAvailableSlots();
  const availableDates = [...new Set(allSlots.map((slot) => slot.date))];
  const availableSlotsForDate = allSlots.filter((slot) => slot.date === selectedDate);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    setIsSubmitting(true);
    try {
      // For demo, use a fake userId. In real app, get from auth context or JWT.
      const userId = typeof window !== "undefined" ? localStorage.getItem("userId") || "demo-user" : "demo-user";
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          doctorId,
          date: selectedDate,
          time: selectedTime,
          type: selectedType,
          reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setApiError(data.error || "Failed to book appointment");
        setIsSubmitting(false);
        return;
      }
      setSuccess(true);
      setTimeout(() => {
        router.push(`/appointments/confirmation?doctor=${doctor.firstName}%20${doctor.lastName}&date=${selectedDate}&time=${selectedTime}`);
      }, 1200);
    } catch (err) {
      setApiError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading doctor...</div>;
  }
  if (error || !doctor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Doctor not found</h1>
          <Link href="/doctors" className="text-indigo-600 hover:text-indigo-700">
            Back to Doctors
          </Link>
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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/doctors" className="text-indigo-600 hover:text-indigo-700 mb-4 inline-block">
            ← Back to Doctors
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Book Appointment</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Doctor Info */}
          <div className="lg:col-span-1">
            <Card className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center">
                  <span className="text-indigo-700 text-lg font-semibold">
                    {doctor.firstName[0]}{doctor.lastName[0]}
                  </span>
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Dr. {doctor.firstName} {doctor.lastName}</h2>
                  <p className="text-indigo-600 font-medium">{doctor.specialty}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">{doctor.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">{doctor.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Consultation Fee: ₹{doctor.consultationFee}</span>
                </div>
              </div>
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{doctor.rating.toFixed(1)} ★</Badge>
                  <span className="text-sm text-gray-600">({doctor.totalReviews} reviews)</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Booking Form */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Appointment Type */}
                <div>
                  <Label>Appointment Type</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                    {appointmentTypes.map((type) => (
                      <Button
                        key={type.id}
                        type="button"
                        variant={selectedType === type.id ? "default" : "outline"}
                        onClick={() => setSelectedType(type.id)}
                        className="flex flex-col items-start h-auto py-4"
                      >
                        <span className="font-medium">{type.name}</span>
                        <span className="text-xs text-gray-500">{type.duration} • ₹{type.price}</span>
                      </Button>
                    ))}
                  </div>
                </div>
                {/* Date Selection */}
                <div>
                  <Label htmlFor="date">Select Date</Label>
                  <select
                    id="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 mt-1"
                    required
                  >
                    <option value="">Choose a date</option>
                    {availableDates.map((date) => (
                      <option key={date} value={date}>
                        {new Date(date).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                      </option>
                    ))}
                  </select>
                </div>
                {/* Time Selection */}
                {selectedDate && (
                  <div>
                    <Label htmlFor="time">Select Time</Label>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      {availableSlotsForDate.map((slot) => (
                        <Button
                          key={slot.time}
                          type="button"
                          variant={selectedTime === slot.time ? "default" : "outline"}
                          onClick={() => setSelectedTime(slot.time)}
                          className="h-auto py-2"
                        >
                          {slot.time}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
                {/* Patient Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="patientName">Full Name</Label>
                    <Input
                      id="patientName"
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="patientEmail">Email</Label>
                    <Input
                      id="patientEmail"
                      type="email"
                      value={patientEmail}
                      onChange={(e) => setPatientEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="patientPhone">Phone Number</Label>
                  <Input
                    id="patientPhone"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="reason">Reason for Visit</Label>
                  <Textarea
                    id="reason"
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Please describe your symptoms or reason for the appointment..."
                  />
                </div>
                {apiError && <Badge variant="destructive" className="w-full justify-center">{apiError}</Badge>}
                {success && <Badge className="w-full justify-center">Appointment booked! Redirecting...</Badge>}
                <Button
                  type="submit"
                  disabled={isSubmitting || !selectedDate || !selectedTime || !selectedType}
                  className="w-full"
                >
                  {isSubmitting ? "Booking Appointment..." : "Book Appointment"}
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
} 