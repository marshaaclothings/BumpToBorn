import { type User, type InsertUser, type ContactSubmission, type InsertContactSubmission, type PortfolioImage, type InsertPortfolioImage, type Booking, type InsertBooking, type Availability, type InsertAvailability } from "@shared/schema";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createContactSubmission(submission: InsertContactSubmission): Promise<ContactSubmission>;
  getContactSubmissions(): Promise<ContactSubmission[]>;
  getPortfolioImages(includeInactive?: boolean): Promise<PortfolioImage[]>;
  createPortfolioImage(image: InsertPortfolioImage): Promise<PortfolioImage>;
  updatePortfolioImage(id: string, image: Partial<InsertPortfolioImage>): Promise<PortfolioImage | undefined>;
  deletePortfolioImage(id: string): Promise<boolean>;
  getBookings(): Promise<Booking[]>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBooking(id: string, booking: Partial<InsertBooking>): Promise<Booking | undefined>;
  deleteBooking(id: string): Promise<boolean>;
  getAvailability(date?: Date): Promise<Availability[]>;
  createAvailability(availability: InsertAvailability): Promise<Availability>;
  updateAvailability(id: string, availability: Partial<InsertAvailability>): Promise<Availability | undefined>;
  deleteAvailability(id: string): Promise<boolean>;
  getAvailableTimeSlots(date: Date): Promise<string[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private contactSubmissions: Map<string, ContactSubmission>;
  private portfolioImages: Map<string, PortfolioImage>;
  private bookings: Map<string, Booking>;
  private availability: Map<string, Availability>;

  constructor() {
    this.users = new Map();
    this.contactSubmissions = new Map();
    this.portfolioImages = new Map();
    this.bookings = new Map();
    this.availability = new Map();
    
    // Initialize with default data
    this.loadContactSubmissionsFromDisk();
    this.seedPortfolioImages();
    this.seedAvailability();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createContactSubmission(insertSubmission: InsertContactSubmission): Promise<ContactSubmission> {
    const id = randomUUID();
    const submission: ContactSubmission = {
      ...insertSubmission,
      id,
      createdAt: new Date(),
    };
    this.contactSubmissions.set(id, submission);
    this.saveContactSubmissionsToDisk();
    return submission;
  }

  async getContactSubmissions(): Promise<ContactSubmission[]> {
    return Array.from(this.contactSubmissions.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  // Persist contact submissions to disk so they survive server restarts
  private saveContactSubmissionsToDisk(): void {
    try {
      const dataDir = path.resolve(process.cwd(), "data");
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      const filePath = path.join(dataDir, "contactSubmissions.json");
      // Serialize dates as ISO strings
      const all = Array.from(this.contactSubmissions.values()).sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
      );
      const serializable = all.map((s) => ({
        ...s,
        createdAt: s.createdAt.toISOString(),
      }));
      fs.writeFileSync(filePath, JSON.stringify(serializable, null, 2), "utf-8");
    } catch {}
  }

  // Load contact submissions from disk on startup
  private loadContactSubmissionsFromDisk(): void {
    try {
      const dataDir = path.resolve(process.cwd(), "data");
      const filePath = path.join(dataDir, "contactSubmissions.json");
      if (!fs.existsSync(filePath)) return;

      const raw = fs.readFileSync(filePath, "utf-8");
      if (!raw) return;

      const parsed = JSON.parse(raw) as Array<
        Omit<ContactSubmission, "createdAt"> & { createdAt: string }
      >;
      parsed.forEach((p) => {
        const submission: ContactSubmission = {
          ...p,
          createdAt: new Date(p.createdAt),
        };
        this.contactSubmissions.set(submission.id, submission);
      });
    } catch {}
  }

  private seedPortfolioImages(): void {
    const defaultImages = [
      {
        id: randomUUID(),
        title: "Expecting Mother in Nature",
        category: "maternity",
        imageUrl: "/attached_assets/generated_images/maternity-photo_b9d1e2f4.png",
        altText: "Beautiful expectant mother in flowing dress outdoors",
        isActive: "true",
        sortOrder: "1",
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        title: "Newborn Baby Portrait",
        category: "newborn",
        imageUrl: "/attached_assets/generated_images/newborn-baby_c8a7f6e5.png",
        altText: "Peaceful sleeping newborn baby",
        isActive: "true",
        sortOrder: "2",
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        title: "Mother and Baby Bond",
        category: "mother-baby",
        imageUrl: "/attached_assets/generated_images/mother-baby-bond_d9c8b7a6.png",
        altText: "Tender moment between mother and newborn baby",
        isActive: "true",
        sortOrder: "3",
        createdAt: new Date(),
      }
    ];

    defaultImages.forEach(image => {
      this.portfolioImages.set(image.id, image as PortfolioImage);
    });
  }

  async getPortfolioImages(includeInactive: boolean = false): Promise<PortfolioImage[]> {
    return Array.from(this.portfolioImages.values())
      .filter(image => includeInactive || image.isActive === "true")
      .sort((a, b) => parseInt(a.sortOrder) - parseInt(b.sortOrder));
  }

  async createPortfolioImage(insertImage: InsertPortfolioImage): Promise<PortfolioImage> {
    const id = randomUUID();
    const image: PortfolioImage = {
      id,
      title: insertImage.title,
      category: insertImage.category,
      imageUrl: insertImage.imageUrl,
      altText: insertImage.altText,
      isActive: insertImage.isActive ?? 'true',
      sortOrder: insertImage.sortOrder ?? '0',
      createdAt: new Date(),
    };
    this.portfolioImages.set(id, image);
    return image;
  }

  async updatePortfolioImage(id: string, updateData: Partial<InsertPortfolioImage>): Promise<PortfolioImage | undefined> {
    const existing = this.portfolioImages.get(id);
    if (!existing) return undefined;

    const updated: PortfolioImage = {
      ...existing,
      ...updateData,
    };
    this.portfolioImages.set(id, updated);
    return updated;
  }

  async deletePortfolioImage(id: string): Promise<boolean> {
    return this.portfolioImages.delete(id);
  }

  private seedAvailability(): void {
    const timeSlots = ['09:00', '11:00', '13:00', '15:00'];
    const today = new Date();
    
    // Seed availability for the next 30 days
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      // Skip Sundays (day 0) for professional photography business
      if (date.getDay() !== 0) {
        timeSlots.forEach(slot => {
          const availability: Availability = {
            id: randomUUID(),
            date: date,
            timeSlot: slot,
            isAvailable: 'true',
            maxBookings: '1',
            notes: null,
            createdAt: new Date(),
          };
          this.availability.set(availability.id, availability);
        });
      }
    }
  }

  async getBookings(): Promise<Booking[]> {
    return Array.from(this.bookings.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const id = randomUUID();
    const booking: Booking = {
      id,
      clientName: insertBooking.clientName,
      clientEmail: insertBooking.clientEmail,
      clientPhone: insertBooking.clientPhone,
      sessionType: insertBooking.sessionType,
      sessionDate: insertBooking.sessionDate,
      sessionTime: insertBooking.sessionTime,
      duration: insertBooking.duration ?? '2',
      status: insertBooking.status ?? 'pending',
      notes: insertBooking.notes ?? null,
      location: insertBooking.location ?? null,
      price: insertBooking.price ?? null,
      createdAt: new Date(),
    };
    this.bookings.set(id, booking);
    return booking;
  }

  async updateBooking(id: string, updateData: Partial<InsertBooking>): Promise<Booking | undefined> {
    const existing = this.bookings.get(id);
    if (!existing) return undefined;

    const updated: Booking = {
      ...existing,
      ...updateData,
    };
    this.bookings.set(id, updated);
    return updated;
  }

  async deleteBooking(id: string): Promise<boolean> {
    return this.bookings.delete(id);
  }

  async getAvailability(date?: Date): Promise<Availability[]> {
    const availabilities = Array.from(this.availability.values());
    
    if (date) {
      const dateStr = date.toDateString();
      return availabilities
        .filter(a => new Date(a.date).toDateString() === dateStr)
        .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot));
    }
    
    return availabilities.sort((a, b) => {
      const dateCompare = new Date(a.date).getTime() - new Date(b.date).getTime();
      if (dateCompare === 0) {
        return a.timeSlot.localeCompare(b.timeSlot);
      }
      return dateCompare;
    });
  }

  async createAvailability(insertAvailability: InsertAvailability): Promise<Availability> {
    const id = randomUUID();
    const availability: Availability = {
      id,
      date: insertAvailability.date,
      timeSlot: insertAvailability.timeSlot,
      isAvailable: insertAvailability.isAvailable ?? 'true',
      maxBookings: insertAvailability.maxBookings ?? '1',
      notes: insertAvailability.notes ?? null,
      createdAt: new Date(),
    };
    this.availability.set(id, availability);
    return availability;
  }

  async updateAvailability(id: string, updateData: Partial<InsertAvailability>): Promise<Availability | undefined> {
    const existing = this.availability.get(id);
    if (!existing) return undefined;

    const updated: Availability = {
      ...existing,
      ...updateData,
    };
    this.availability.set(id, updated);
    return updated;
  }

  async deleteAvailability(id: string): Promise<boolean> {
    return this.availability.delete(id);
  }

  async getAvailableTimeSlots(date: Date): Promise<string[]> {
    const dateStr = date.toDateString();
    
    // Get availability for the date
    const availabilities = Array.from(this.availability.values())
      .filter(a => new Date(a.date).toDateString() === dateStr && a.isAvailable === 'true');
    
    // Get existing bookings for the date
    const bookings = Array.from(this.bookings.values())
      .filter(b => new Date(b.sessionDate).toDateString() === dateStr && b.status !== 'cancelled');
    
    // Filter out slots that are already booked
    const availableSlots: string[] = [];
    
    availabilities.forEach(availability => {
      const bookingsForSlot = bookings.filter(b => b.sessionTime === availability.timeSlot);
      const maxBookings = parseInt(availability.maxBookings);
      
      if (bookingsForSlot.length < maxBookings) {
        availableSlots.push(availability.timeSlot);
      }
    });
    
    return availableSlots.sort();
  }
}

export const storage = new MemStorage();