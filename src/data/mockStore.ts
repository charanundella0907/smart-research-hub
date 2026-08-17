import { User, StudentProfile, ProjectTitle, StudentSubmissions, NotificationItem, SystemReport } from '../types.ts';

// Initial Seed Users
export const usersStore: User[] = [
  {
    id: 'usr_admin_1',
    email: 'admin@aids.edu',
    name: 'Dr. Ramesh Kumar (R&D Coordinator)',
    role: 'admin',
    isEmailVerified: true,
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date('2026-01-01').toISOString(),
  },
  {
    id: 'usr_student_1',
    email: 'student@aids.edu',
    name: 'Ananya Sharma',
    role: 'student',
    isEmailVerified: true,
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date('2026-01-10').toISOString(),
  },
  {
    id: 'usr_student_2',
    email: 'rahul.v@aids.edu',
    name: 'Rahul Verma',
    role: 'student',
    isEmailVerified: true,
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date('2026-01-12').toISOString(),
  },
  {
    id: 'usr_student_3',
    email: 'priya.k@aids.edu',
    name: 'Priya Krishnan',
    role: 'student',
    isEmailVerified: true,
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date('2026-01-05').toISOString(),
  },
];

// Mock password map (id -> password)
export const passwordStore: Record<string, string> = {
  usr_admin_1: 'admin123',
  usr_student_1: 'student123',
  usr_student_2: 'rahul123',
  usr_student_3: 'priya123',
};

// Pending Email verification codes (email -> code)
export const verificationCodes: Record<string, { code: string; expiresAt: number; unverifiedUser: Partial<User> & { password: string; rollNumber: string; section: string } }> = {};

// Student Profiles
export const studentProfilesStore: Record<string, StudentProfile> = {
  usr_student_1: {
    id: 'prof_1',
    userId: 'usr_student_1',
    name: 'Ananya Sharma',
    email: 'student@aids.edu',
    rollNumber: '21AD045',
    section: 'AI&DS-A',
    photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    phone: '+91 9876543210',
  },
  usr_student_2: {
    id: 'prof_2',
    userId: 'usr_student_2',
    name: 'Rahul Verma',
    email: 'rahul.v@aids.edu',
    rollNumber: '21AD088',
    section: 'AI&DS-B',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    phone: '+91 9812345678',
  },
  usr_student_3: {
    id: 'prof_3',
    userId: 'usr_student_3',
    name: 'Priya Krishnan',
    email: 'priya.k@aids.edu',
    rollNumber: '21AD012',
    section: 'AI&DS-A',
    photoUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    phone: '+91 9765432109',
  },
};

// 42 days (6 weeks / 2 months) in ms
const FORTY_TWO_DAYS_MS = 42 * 24 * 60 * 60 * 1000;

// Project Titles
export const projectTitlesStore: ProjectTitle[] = [
  {
    id: 'title_1',
    studentId: 'usr_student_1',
    studentName: 'Ananya Sharma',
    rollNumber: '21AD045',
    section: 'AI&DS-A',
    title: 'Autonomous Plant Disease Detection using Vision Transformers and Edge AI',
    domain: 'Computer Vision',
    techStack: 'PyTorch, Vision Transformer (ViT), Raspberry Pi 4, OpenCV, FastAPI',
    summary: 'A real-time leaf disease diagnosis model running on low-power IoT cameras for precision agriculture in rural farms.',
    status: 'APPROVED',
    submittedAt: new Date('2026-01-15T10:00:00Z').toISOString(),
    approvedAt: new Date('2026-01-16T14:30:00Z').toISOString(),
    countdownDeadline: new Date(Date.now() + FORTY_TWO_DAYS_MS - 5 * 86400000).toISOString(), // 37 days remaining
  },
  {
    id: 'title_2',
    studentId: 'usr_student_2',
    studentName: 'Rahul Verma',
    rollNumber: '21AD088',
    section: 'AI&DS-B',
    title: 'Multimodal Fake News Classifier for Regional Indian Languages using XLM-RoBERTa',
    domain: 'Natural Language Processing',
    techStack: 'Python, HuggingFace, XLM-RoBERTa, Streamlit, PostgreSQL',
    summary: 'Detecting cross-platform disinformation in Hindi and Tamil articles using transformer-based cross-lingual embeddings.',
    status: 'PENDING',
    submittedAt: new Date('2026-01-20T09:15:00Z').toISOString(),
  },
  {
    id: 'title_3',
    studentId: 'usr_student_3',
    studentName: 'Priya Krishnan',
    rollNumber: '21AD012',
    section: 'AI&DS-A',
    title: 'Federated Learning Framework for Privacy-Preserving Medical Image Segmentation',
    domain: 'Deep Learning / Healthcare',
    techStack: 'PySyft, PyTorch, UNet++, Docker, Flask',
    summary: 'Collaborative tumor segmentation across decentralized hospital databases without sharing raw patient DICOM scans.',
    status: 'APPROVED',
    submittedAt: new Date('2026-01-08T11:20:00Z').toISOString(),
    approvedAt: new Date('2026-01-09T16:00:00Z').toISOString(),
    countdownDeadline: new Date(Date.now() + FORTY_TWO_DAYS_MS - 20 * 86400000).toISOString(),
  },
];

// Student Weekly Submissions Store
export const submissionsStore: Record<string, StudentSubmissions> = {
  usr_student_1: {
    studentId: 'usr_student_1',
    week1Completed: true,
    week1Deadline: new Date(Date.now() + 2 * 86400000).toISOString(),
    week1Data: {
      projectDescription: `Plant diseases cause devastating crop yield losses globally, severely impacting smallholder farmers who lack immediate access to agricultural experts. Traditional manual diagnosis is slow, error-prone, and expensive. This project addresses this bottleneck by proposing a compact, autonomous AI pipeline utilizing Vision Transformers (ViT) fine-tuned for leaf-level pathology classification on constrained edge devices like the Raspberry Pi 4. The system continuously ingests thermal and standard RGB camera frames from farm surveillance nodes, runs quantized inferencing, and instantly alerts farmers via SMS or a lightweight web interface regarding early-stage fungal, bacterial, or viral infections. By deploying lightweight edge models optimized via TensorRT, we aim to maintain high diagnostic precision (>94% accuracy) while guaranteeing offline operational capability in remote agricultural regions with limited connectivity. The dataset consists of over 54,000 high-resolution leaf images spanning 14 crop species and 26 distinct disease categories, augmented through synthetic diffusion transformations to enhance generalization across varied ambient lighting conditions.`,
      wordCount: 162,
      objectives: '1. Train ViT-Small model on PlantVillage benchmark.\n2. Quantize model to INT8 for Raspberry Pi inferencing.\n3. Build low-latency alert dashboard.',
      problemStatement: 'Lack of timely and affordable plant disease diagnosis in low-resource agricultural sectors leading to heavy crop yield loss.',
      submittedAt: new Date('2026-01-18T11:00:00Z').toISOString(),
    },
    week2Completed: true,
    week2Deadline: new Date(Date.now() + 10 * 86400000).toISOString(),
    week2Data: {
      approaches: [
        {
          title: 'Standard Convolutional Neural Networks (ResNet-50)',
          methodology: 'Traditional deep CNN trained end-to-end on RGB leaf imagery with standard cross-entropy loss.',
          pros: 'Low computational footprint, easy to export to ONNX runtime, well-documented architecture.',
          cons: 'Struggles with long-range spatial dependencies and subtle early-stage localized lesions.',
        },
        {
          title: 'YOLOv8 Object Detection Pipeline',
          methodology: 'Bounding-box based object detector identifying and isolating infected regions on individual leaves.',
          pros: 'Provides precise spatial localization of disease spots on dense foliage.',
          cons: 'Requires expensive bounding box annotations and higher memory footprint during inferencing.',
        },
        {
          title: 'Vision Transformer (ViT) with Self-Attention',
          methodology: 'Patch-based self-attention mechanism capturing global contextual relationships across the entire leaf surface.',
          pros: 'Superior accuracy (+4.2% over ResNet), robust to occlusion and varying background soil noise.',
          cons: 'Higher initial parameter count, requires quantization for edge hardware execution.',
        },
        {
          title: 'Hybrid CNN-Transformer Architecture (MobileViT)',
          methodology: 'Combines local feature extraction of depthwise separable convolutions with global transformer layers.',
          pros: 'Optimal balance of accuracy (95.1%) and inference speed (<45ms per frame on Raspberry Pi 4).',
          cons: 'Complex loss function tuning during hyperparameter optimization.',
        },
      ],
      comparativeAnalysis: 'MobileViT demonstrates superior throughput on ARM-based hardware compared to standard ViT while outperforming ResNet-50 in multi-label disease edge cases.',
      chosenApproachJustification: 'MobileViT (Objective Solution 4) was selected due to its 95.1% accuracy and sub-50ms latency on edge nodes without requiring cloud API calls.',
      submittedAt: new Date('2026-01-22T15:30:00Z').toISOString(),
    },
    week3Completed: false,
    week3Deadline: new Date(Date.now() + 12 * 86400000).toISOString(),
    week4Completed: false,
    unlockRequests: [],
    updatedAt: new Date('2026-01-22T15:30:00Z').toISOString(),
  },
  usr_student_3: {
    studentId: 'usr_student_3',
    week1Completed: true,
    week1Data: {
      projectDescription: `Medical imaging data sharing across clinical institutions is heavily restricted due to stringent patient privacy regulations (HIPAA/GDPR). Consequently, centralizing multi-center MRI and CT datasets for training robust deep learning segmentation models is often impossible. This research develops a privacy-preserving Federated Learning (FL) framework tailored for 3D brain tumor segmentation using UNet++ architectures. Instead of transferring raw DICOM imaging to a central server, local models are trained independently on institutional nodes, and only encrypted gradient updates are aggregated using the Federated Averaging (FedAvg) algorithm with Differential Privacy guarantees. We evaluate the framework against centralized UNet++ models on the BraTS 2023 benchmark dataset across 4 simulated hospital nodes. Results demonstrate that our FL implementation achieves a Dice Similarity Coefficient of 0.884, coming within 1.5% of the centralized baseline while ensuring zero raw patient data leakage across hospital networks.`,
      wordCount: 154,
      objectives: '1. Implement FedAvg server with differential privacy.\n2. Train 3D UNet++ models on decentralized clinical nodes.\n3. Validate Dice score stability.',
      problemStatement: 'Inability to aggregate distributed clinical imaging datasets due to privacy laws, limiting deep learning diagnostic accuracy.',
      submittedAt: new Date('2026-01-10T09:00:00Z').toISOString(),
    },
    week2Completed: true,
    week2Data: {
      approaches: [
        {
          title: 'Centralized Deep Learning Model',
          methodology: 'Pool all data into a single server and train standard 3D UNet.',
          pros: 'Highest achievable accuracy baseline.',
          cons: 'Violates patient privacy and medical compliance regulations.',
        },
        {
          title: 'Standard FedAvg with PySyft',
          methodology: 'Synchronous gradient aggregation across client nodes.',
          pros: 'Keeps raw data strictly local to hospital nodes.',
          cons: 'Vulnerable to gradient inversion attacks without noise addition.',
        },
        {
          title: 'Homomorphic Encryption Federated Learning',
          methodology: 'Encrypt weight tensors before server aggregation.',
          pros: 'Mathematically secure against eavesdropping.',
          cons: 'Extremely heavy computational overhead (10x slower epoch time).',
        },
        {
          title: 'Differential Privacy Federated Learning (FedDP)',
          methodology: 'Inject calibrated Gaussian noise to local updates prior to aggregation.',
          pros: 'High security against reconstruction attacks with minimal computational overhead.',
          cons: 'Slight reduction in convergence speed.',
        },
      ],
      comparativeAnalysis: 'FedDP (Approach 4) offers optimal privacy guarantees without the massive latency penalty of homomorphic encryption.',
      chosenApproachJustification: 'Selected Approach 4 because it satisfies HIPAA compliance while maintaining 0.884 Dice score performance.',
      submittedAt: new Date('2026-01-14T11:00:00Z').toISOString(),
    },
    week3Completed: true,
    week3Data: {
      implementationResults: 'Successfully deployed 4 Docker-containerized client nodes running PySyft and PyTorch. The FedAvg aggregator completed 50 communication rounds seamlessly.',
      testingResults: 'Achieved 88.4% Dice score for Whole Tumor (WT), 84.1% for Tumor Core (TC), and 79.8% for Enhancing Tumor (ET). Differential privacy epsilon = 2.4.',
      testCasesPassed: 48,
      testCasesTotal: 50,
      resultImageUrls: [
        'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=600&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600&auto=format&fit=crop&q=80',
      ],
      pdfFileUrl: '/uploads/priya_week3_results.pdf',
      pdfFileName: 'BraTS_Federated_Testing_Report.pdf',
      submittedAt: new Date('2026-01-18T14:00:00Z').toISOString(),
    },
    week4Completed: true,
    week4Data: {
      githubRepoUrl: 'https://github.com/aids-rd-portal/federated-brain-segmentation',
      prototypeScreenshotUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=80',
      finalResultScreenshotUrl: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=600&auto=format&fit=crop&q=80',
      finalReportPdfUrl: '/uploads/priya_final_report.pdf',
      finalReportFileName: 'Federated_Learning_Brain_Tumor_Final_Report.pdf',
      keyFindings: 'Federated learning enables cross-hospital AI collaboration without compromising patient privacy or data confidentiality.',
      submittedAt: new Date('2026-01-22T16:00:00Z').toISOString(),
    },
    updatedAt: new Date('2026-01-22T16:00:00Z').toISOString(),
  },
};

// Notifications Store
export const notificationsStore: NotificationItem[] = [
  {
    id: 'notif_1',
    userId: 'usr_student_1',
    title: 'Project Title Approved!',
    message: 'Your project title "Autonomous Plant Disease Detection..." has been approved by Dr. Ramesh Kumar. You have 30 days to complete all weekly milestones.',
    createdAt: new Date('2026-01-16T14:30:00Z').toISOString(),
    isRead: true,
    type: 'APPROVAL',
  },
  {
    id: 'notif_2',
    userId: 'usr_student_1',
    title: 'Week 2 Unlocked',
    message: 'Week 1 Project Description was validated (162 words). Week 2 Literature Review is now unlocked.',
    createdAt: new Date('2026-01-18T11:05:00Z').toISOString(),
    isRead: false,
    type: 'WEEK_UNLOCK',
  },
  {
    id: 'notif_3',
    userId: 'usr_student_2',
    title: 'Title Under Review',
    message: 'Your title "Multimodal Fake News Classifier..." is currently under evaluation by the R&D committee.',
    createdAt: new Date('2026-01-20T09:20:00Z').toISOString(),
    isRead: false,
    type: 'SYSTEM',
  },
];
