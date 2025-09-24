import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertContactSubmissionSchema, insertPortfolioImageSchema, updatePortfolioImageSchema, insertBookingSchema, updateBookingSchema, insertAvailabilitySchema, updateAvailabilitySchema } from "@shared/schema";
import { sendContactNotification, testEmailConfiguration } from "./lib/email";
import { requireAdminAuth, checkAdminAuth } from "./middleware/auth";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // Contact form submission endpoint
  app.post("/api/contact", async (req, res) => {
    try {
      // Validate the request body
      const validatedData = insertContactSubmissionSchema.parse(req.body);
      
      // Store the submission
      const submission = await storage.createContactSubmission(validatedData);
      
      // Send notification emails
      try {
        await sendContactNotification(submission);
      } catch (emailError) {
        console.error("Failed to send notification emails:", emailError);
        // Don't fail the request if email fails - log it and continue
      }
      
      res.status(201).json({ 
        success: true, 
        message: "Contact form submitted successfully",
        id: submission.id
      });
    } catch (error) {
      console.error("Contact form submission error:", error);
      res.status(400).json({ 
        success: false, 
        message: error instanceof Error ? error.message : "Invalid form data" 
      });
    }
  });

  // Admin-only: Upload a local image (base64) and get a public URL
  app.post("/api/portfolio/upload", requireAdminAuth, async (req, res) => {
    try {
      const { dataUrl, filename } = req.body as { dataUrl?: string; filename?: string };
      if (!dataUrl || typeof dataUrl !== 'string') {
        return res.status(400).json({ success: false, message: "Missing dataUrl" });
      }

      // Parse data URL: data:<mime>;base64,<data>
      const match = dataUrl.match(/^data:(.+);base64,(.*)$/);
      if (!match) {
        return res.status(400).json({ success: false, message: "Invalid dataUrl format" });
      }
      const mime = match[1];
      const base64 = match[2];
      const buffer = Buffer.from(base64, 'base64');

      // Determine extension
      const extFromMime = (() => {
        if (mime.includes('png')) return '.png';
        if (mime.includes('jpeg') || mime.includes('jpg')) return '.jpg';
        if (mime.includes('webp')) return '.webp';
        if (mime.includes('gif')) return '.gif';
        return filename && filename.includes('.') ? `.${filename.split('.').pop()}` : '';
      })();

      const uploadsDir = path.resolve(process.cwd(), 'uploads');
      const portfolioDir = path.join(uploadsDir, 'portfolio');
      try {
        if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
        if (!fs.existsSync(portfolioDir)) fs.mkdirSync(portfolioDir, { recursive: true });
      } catch {}

      const safeBase = (filename?.split(/[\\\/]/).pop()?.replace(/[^a-zA-Z0-9-_\.]/g, '') || 'image');
      const unique = randomUUID();
      const outName = `${safeBase}-${unique}${extFromMime || ''}`;
      const outPath = path.join(portfolioDir, outName);
      fs.writeFileSync(outPath, buffer);

      const publicUrl = `/uploads/portfolio/${outName}`;
      return res.status(201).json({ success: true, url: publicUrl });
    } catch (error) {
      console.error('Upload failed', error);
      return res.status(500).json({ success: false, message: 'Upload failed' });
    }
  });

  // Admin authentication check endpoint
  app.post("/api/admin/auth", (req, res) => {
    checkAdminAuth(req, res);
  });

  // Get all contact submissions (admin only)
  app.get("/api/contact/submissions", requireAdminAuth, async (req, res) => {
    try {
      const submissions = await storage.getContactSubmissions();
      res.json(submissions);
    } catch (error) {
      console.error("Error fetching contact submissions:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to fetch submissions" 
      });
    }
  });

  // Test email configuration endpoint (admin only)
  app.get("/api/test-email", requireAdminAuth, async (req, res) => {
    try {
      const isEmailConfigured = await testEmailConfiguration();
      res.json({ 
        configured: isEmailConfigured,
        message: isEmailConfigured 
          ? "Email configuration is working" 
          : "Email configuration needs setup"
      });
    } catch (error) {
      res.json({ 
        configured: false, 
        message: "Email configuration test failed",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Portfolio management endpoints (admin only)
  app.get("/api/portfolio/images", requireAdminAuth, async (req, res) => {
    try {
      // Admin gets all images including inactive ones
      const images = await storage.getPortfolioImages(true);
      res.json(images);
    } catch (error) {
      console.error("Error fetching portfolio images:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to fetch portfolio images" 
      });
    }
  });

  app.post("/api/portfolio/images", requireAdminAuth, async (req, res) => {
    try {
      const validatedData = insertPortfolioImageSchema.parse(req.body);
      const image = await storage.createPortfolioImage(validatedData);
      res.status(201).json({ success: true, image });
    } catch (error) {
      console.error("Error creating portfolio image:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ 
          success: false, 
          message: "Invalid image data provided" 
        });
      } else {
        res.status(500).json({ 
          success: false, 
          message: "Failed to create portfolio image" 
        });
      }
    }
  });

  app.patch("/api/portfolio/images/:id", requireAdminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = updatePortfolioImageSchema.parse(req.body);
      
      const updatedImage = await storage.updatePortfolioImage(id, validatedData);
      if (!updatedImage) {
        return res.status(404).json({
          success: false,
          message: "Portfolio image not found"
        });
      }
      
      res.json({ success: true, image: updatedImage });
    } catch (error) {
      console.error("Error updating portfolio image:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ 
          success: false, 
          message: "Invalid update data provided" 
        });
      } else {
        res.status(500).json({ 
          success: false, 
          message: "Failed to update portfolio image" 
        });
      }
    }
  });

  app.delete("/api/portfolio/images/:id", requireAdminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deletePortfolioImage(id);
      
      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: "Portfolio image not found"
        });
      }
      
      res.json({ success: true, message: "Portfolio image deleted successfully" });
    } catch (error) {
      console.error("Error deleting portfolio image:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to delete portfolio image" 
      });
    }
  });

  // Public endpoint to get active portfolio images only
  app.get("/api/portfolio", async (req, res) => {
    try {
      // Public endpoint only returns active images
      const images = await storage.getPortfolioImages(false);
      res.json(images);
    } catch (error) {
      console.error("Error fetching public portfolio:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to fetch portfolio" 
      });
    }
  });

  // Booking system endpoints
  
  // Public: Get available time slots for a date
  app.get("/api/availability/:date", async (req, res) => {
    try {
      const date = new Date(req.params.date);
      if (isNaN(date.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid date format"
        });
      }
      
      const availableSlots = await storage.getAvailableTimeSlots(date);
      res.json({ availableSlots });
    } catch (error) {
      console.error("Error fetching available slots:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to fetch available slots" 
      });
    }
  });

  // Public: Create booking (requires validation and availability check)
  app.post("/api/bookings", async (req, res) => {
    try {
      const validatedData = insertBookingSchema.parse(req.body);
      
      // Check if the time slot is still available
      const sessionDate = new Date(validatedData.sessionDate);
      const availableSlots = await storage.getAvailableTimeSlots(sessionDate);
      
      if (!availableSlots.includes(validatedData.sessionTime)) {
        return res.status(400).json({
          success: false,
          message: "Selected time slot is no longer available"
        });
      }
      
      const booking = await storage.createBooking(validatedData);
      res.status(201).json({ success: true, booking });
    } catch (error) {
      console.error("Error creating booking:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ 
          success: false, 
          message: "Invalid booking data provided" 
        });
      } else {
        res.status(500).json({ 
          success: false, 
          message: "Failed to create booking" 
        });
      }
    }
  });

  // Admin: Get all bookings
  app.get("/api/bookings", requireAdminAuth, async (req, res) => {
    try {
      const bookings = await storage.getBookings();
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to fetch bookings" 
      });
    }
  });

  // Admin: Update booking
  app.patch("/api/bookings/:id", requireAdminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = updateBookingSchema.parse(req.body);
      
      const updatedBooking = await storage.updateBooking(id, validatedData);
      if (!updatedBooking) {
        return res.status(404).json({
          success: false,
          message: "Booking not found"
        });
      }
      
      res.json({ success: true, booking: updatedBooking });
    } catch (error) {
      console.error("Error updating booking:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ 
          success: false, 
          message: "Invalid booking update data provided" 
        });
      } else {
        res.status(500).json({ 
          success: false, 
          message: "Failed to update booking" 
        });
      }
    }
  });

  // Admin: Delete booking
  app.delete("/api/bookings/:id", requireAdminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteBooking(id);
      
      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: "Booking not found"
        });
      }
      
      res.json({ success: true, message: "Booking deleted successfully" });
    } catch (error) {
      console.error("Error deleting booking:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to delete booking" 
      });
    }
  });

  // Admin: Manage availability
  app.get("/api/admin/availability", requireAdminAuth, async (req, res) => {
    try {
      const date = req.query.date ? new Date(req.query.date as string) : undefined;
      const availability = await storage.getAvailability(date);
      res.json(availability);
    } catch (error) {
      console.error("Error fetching availability:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to fetch availability" 
      });
    }
  });

  app.post("/api/admin/availability", requireAdminAuth, async (req, res) => {
    try {
      const validatedData = insertAvailabilitySchema.parse(req.body);
      const availability = await storage.createAvailability(validatedData);
      res.status(201).json({ success: true, availability });
    } catch (error) {
      console.error("Error creating availability:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ 
          success: false, 
          message: "Invalid availability data provided" 
        });
      } else {
        res.status(500).json({ 
          success: false, 
          message: "Failed to create availability" 
        });
      }
    }
  });

  app.patch("/api/admin/availability/:id", requireAdminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = updateAvailabilitySchema.parse(req.body);
      
      const updatedAvailability = await storage.updateAvailability(id, validatedData);
      if (!updatedAvailability) {
        return res.status(404).json({
          success: false,
          message: "Availability slot not found"
        });
      }
      
      res.json({ success: true, availability: updatedAvailability });
    } catch (error) {
      console.error("Error updating availability:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ 
          success: false, 
          message: "Invalid availability update data provided" 
        });
      } else {
        res.status(500).json({ 
          success: false, 
          message: "Failed to update availability" 
        });
      }
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
