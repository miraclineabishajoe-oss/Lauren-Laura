const ComplianceService = (function () {
    const sampleClients = [
        { id: 1, name: 'Acme Corporation' },
        { id: 2, name: 'Globex Industries' },
        { id: 3, name: 'Initech Solutions' },
        { id: 4, name: 'Wayne Enterprises' },
        { id: 5, name: 'Stark Industries' }
    ];

    const sampleEstablishments = [
        { id: 1, clientId: 1, name: 'Acme HQ - Mumbai', state: 'Maharashtra' },
        { id: 2, clientId: 1, name: 'Acme Branch - Pune', state: 'Maharashtra' },
        { id: 3, clientId: 2, name: 'Globex Factory - Chennai', state: 'Tamil Nadu' },
        { id: 4, clientId: 2, name: 'Globex Office - Bangalore', state: 'Karnataka' },
        { id: 5, clientId: 3, name: 'Initech Campus - Hyderabad', state: 'Telangana' },
        { id: 6, clientId: 4, name: 'Wayne HQ - Delhi', state: 'Delhi' },
        { id: 7, clientId: 4, name: 'Wayne Plant - Gurgaon', state: 'Haryana' },
        { id: 8, clientId: 5, name: 'Stark Tower - Mumbai', state: 'Maharashtra' },
        { id: 9, clientId: 5, name: 'Stark R&D - Pune', state: 'Maharashtra' }
    ];

    const statutoryTypes = ['EPF', 'ESI', 'PT', 'LWF'];
    const applicableOptions = ['Yes', 'No', 'Not Confirmed'];
    const approvalStatuses = ['Pending Expert Sign-off', 'Approved'];
    const outputCatalogueStatuses = ['Pending expert sign-off', 'Approved'];

    const sampleStatutoryOutputs = [
        {
            id: 1,
            outputName: 'Placeholder EPF Output A',
            statutoryType: 'EPF',
            jurisdiction: 'Sample Jurisdiction - Central',
            templateVersion: 'v0.1-draft',
            approvalStatus: 'Pending expert sign-off'
        },
        {
            id: 2,
            outputName: 'Placeholder EPF Output B',
            statutoryType: 'EPF',
            jurisdiction: 'Sample Jurisdiction - State A',
            templateVersion: 'v0.2-draft',
            approvalStatus: 'Pending expert sign-off'
        },
        {
            id: 3,
            outputName: 'Placeholder ESI Output A',
            statutoryType: 'ESI',
            jurisdiction: 'Sample Jurisdiction - Central',
            templateVersion: 'v0.1-draft',
            approvalStatus: 'Pending expert sign-off'
        },
        {
            id: 4,
            outputName: 'Placeholder ESI Output B',
            statutoryType: 'ESI',
            jurisdiction: 'Sample Jurisdiction - State B',
            templateVersion: 'v0.1-placeholder',
            approvalStatus: 'Approved'
        },
        {
            id: 5,
            outputName: 'Placeholder PT Output A',
            statutoryType: 'PT',
            jurisdiction: 'Sample Jurisdiction - State A',
            templateVersion: 'v0.1-draft',
            approvalStatus: 'Pending expert sign-off'
        },
        {
            id: 6,
            outputName: 'Placeholder PT Output B',
            statutoryType: 'PT',
            jurisdiction: 'Sample Jurisdiction - State C',
            templateVersion: 'v0.3-placeholder',
            approvalStatus: 'Pending expert sign-off'
        },
        {
            id: 7,
            outputName: 'Placeholder LWF Output A',
            statutoryType: 'LWF',
            jurisdiction: 'Sample Jurisdiction - State B',
            templateVersion: 'v0.1-draft',
            approvalStatus: 'Pending expert sign-off'
        },
        {
            id: 8,
            outputName: 'Placeholder LWF Output B',
            statutoryType: 'LWF',
            jurisdiction: 'Sample Jurisdiction - State C',
            templateVersion: 'v0.2-placeholder',
            approvalStatus: 'Approved'
        }
    ];

    const sampleGenerationHistory = [
        {
            id: 1,
            outputName: 'Placeholder EPF Output A',
            clientName: 'Acme Corporation',
            period: 'Sample Period 2026-03',
            generatedOn: '2026-04-02 10:15 (Sample)',
            generatedBy: 'Elena Vance',
            reviewerName: 'Marcus Sterling',
            reviewStatus: 'Approved',
            reviewReference: 'REV-SAMPLE-1001',
            status: 'Approved',
            ruleVersion: 'rule-pack-placeholder-v0.1',
            sourceInputs: {
                employeeDataset: 'sample_employees_acme_2026_03',
                establishmentRef: 'EST-SAMPLE-A01',
                periodInput: 'Sample Period 2026-03',
                sourceRecordRef: 'SRC-RUN-SAMPLE-01'
            },
            exportEvidence: [
                'sample_epf_output_v1.xlsx',
                'sample_generation_record_1001.csv'
            ]
        },
        {
            id: 2,
            outputName: 'Placeholder ESI Output A',
            clientName: 'Globex Industries',
            period: 'Sample Period 2026-03',
            generatedOn: '2026-04-03 14:40 (Sample)',
            generatedBy: 'Daniel Brooks',
            reviewerName: 'Priya Nair',
            reviewStatus: 'Pending Review',
            reviewReference: 'REV-SAMPLE-1002',
            status: 'Pending Review',
            ruleVersion: 'rule-pack-placeholder-v0.2',
            sourceInputs: {
                employeeDataset: 'sample_employees_globex_2026_03',
                establishmentRef: 'EST-SAMPLE-G02',
                periodInput: 'Sample Period 2026-03',
                sourceRecordRef: 'SRC-RUN-SAMPLE-02'
            },
            exportEvidence: [
                'sample_esi_output_v1.pdf',
                'sample_generation_record_1002.csv'
            ]
        },
        {
            id: 3,
            outputName: 'Placeholder PT Output A',
            clientName: 'Initech Solutions',
            period: 'Sample Period 2026-02',
            generatedOn: '2026-03-04 09:20 (Sample)',
            generatedBy: 'Sophia Lin',
            reviewerName: 'Marcus Sterling',
            reviewStatus: 'Generated',
            reviewReference: 'REV-SAMPLE-1003',
            status: 'Generated',
            ruleVersion: 'rule-pack-placeholder-v0.1',
            sourceInputs: {
                employeeDataset: 'sample_employees_initech_2026_02',
                establishmentRef: 'EST-SAMPLE-I03',
                periodInput: 'Sample Period 2026-02',
                sourceRecordRef: 'SRC-RUN-SAMPLE-03'
            },
            exportEvidence: [
                'sample_pt_output_v1.xlsx'
            ]
        },
        {
            id: 4,
            outputName: 'Placeholder LWF Output A',
            clientName: 'Wayne Enterprises',
            period: 'Sample Period 2026-02',
            generatedOn: '2026-03-05 16:05 (Sample)',
            generatedBy: 'Elena Vance',
            reviewerName: 'Hannah Ross',
            reviewStatus: 'Sent Back',
            reviewReference: 'REV-SAMPLE-1004',
            status: 'Sent Back',
            ruleVersion: 'rule-pack-placeholder-v0.3',
            sourceInputs: {
                employeeDataset: 'sample_employees_wayne_2026_02',
                establishmentRef: 'EST-SAMPLE-W04',
                periodInput: 'Sample Period 2026-02',
                sourceRecordRef: 'SRC-RUN-SAMPLE-04'
            },
            exportEvidence: [
                'sample_lwf_output_v1.pdf',
                'sample_review_log_1004.csv'
            ]
        },
        {
            id: 5,
            outputName: 'Placeholder EPF Output B',
            clientName: 'Stark Industries',
            period: 'Sample Period 2026-01',
            generatedOn: '2026-02-02 11:30 (Sample)',
            generatedBy: 'Daniel Brooks',
            reviewerName: 'Priya Nair',
            reviewStatus: 'Approved',
            reviewReference: 'REV-SAMPLE-1005',
            status: 'Approved',
            ruleVersion: 'rule-pack-placeholder-v0.1',
            sourceInputs: {
                employeeDataset: 'sample_employees_stark_2026_01',
                establishmentRef: 'EST-SAMPLE-S05',
                periodInput: 'Sample Period 2026-01',
                sourceRecordRef: 'SRC-RUN-SAMPLE-05'
            },
            exportEvidence: [
                'sample_epf_output_b_v1.xlsx',
                'sample_epf_summary_v1.pdf'
            ]
        },
        {
            id: 6,
            outputName: 'Placeholder ESI Output B',
            clientName: 'Acme Corporation',
            period: 'Sample Period 2026-01',
            generatedOn: '2026-02-03 15:50 (Sample)',
            generatedBy: 'Sophia Lin',
            reviewerName: 'Hannah Ross',
            reviewStatus: 'Generated',
            reviewReference: 'REV-SAMPLE-1006',
            status: 'Generated',
            ruleVersion: 'rule-pack-placeholder-v0.2',
            sourceInputs: {
                employeeDataset: 'sample_employees_acme_2026_01',
                establishmentRef: 'EST-SAMPLE-A01',
                periodInput: 'Sample Period 2026-01',
                sourceRecordRef: 'SRC-RUN-SAMPLE-06'
            },
            exportEvidence: [
                'sample_esi_output_b_v1.pdf',
                'sample_generation_record_1006.csv'
            ]
        }
    ];

    function buildEvidenceTimeline(status) {
        if (status === 'Approved') {
            return [
                { stage: 'Submitted', state: 'Completed' },
                { stage: 'Validated', state: 'Completed' },
                { stage: 'Correction', state: 'Not Required' },
                { stage: 'Reviewed', state: 'Completed' },
                { stage: 'Approved', state: 'Completed' }
            ];
        }
        if (status === 'Correction Required' || status === 'Sent Back') {
            return [
                { stage: 'Submitted', state: 'Completed' },
                { stage: 'Validated', state: 'Completed' },
                { stage: 'Correction', state: 'Correction Required' },
                { stage: 'Reviewed', state: 'Pending' },
                { stage: 'Approved', state: 'Pending' }
            ];
        }
        if (status === 'Reviewed') {
            return [
                { stage: 'Submitted', state: 'Completed' },
                { stage: 'Validated', state: 'Completed' },
                { stage: 'Correction', state: 'Not Required' },
                { stage: 'Reviewed', state: 'Completed' },
                { stage: 'Approved', state: 'Pending' }
            ];
        }
        if (status === 'Validated') {
            return [
                { stage: 'Submitted', state: 'Completed' },
                { stage: 'Validated', state: 'Completed' },
                { stage: 'Correction', state: 'Pending' },
                { stage: 'Reviewed', state: 'Pending' },
                { stage: 'Approved', state: 'Pending' }
            ];
        }
        return [
            { stage: 'Submitted', state: 'Completed' },
            { stage: 'Validated', state: 'Pending' },
            { stage: 'Correction', state: 'Pending' },
            { stage: 'Reviewed', state: 'Pending' },
            { stage: 'Approved', state: 'Pending' }
        ];
    }

    const sampleEvidenceReviewRecords = [
        {
            id: 1,
            obligation: 'Sample Monthly Record Submission A',
            clientName: 'Acme Corporation',
            establishmentName: 'Acme HQ - Mumbai',
            period: 'Sample Period 2026-03',
            reviewStatus: 'Reviewed',
            reviewComment: '',
            evidenceList: [
                { fileName: 'sample_attendance_sheet_a.xlsx', type: 'Spreadsheet', uploadedBy: 'Elena Vance', uploadedOn: '2026-04-01 (Sample)' },
                { fileName: 'sample_register_extract_a.pdf', type: 'Document', uploadedBy: 'Elena Vance', uploadedOn: '2026-04-02 (Sample)' }
            ],
            timeline: buildEvidenceTimeline('Reviewed')
        },
        {
            id: 2,
            obligation: 'Sample Periodic Compliance Check B',
            clientName: 'Globex Industries',
            establishmentName: 'Globex Factory - Chennai',
            period: 'Sample Period 2026-03',
            reviewStatus: 'Validated',
            reviewComment: '',
            evidenceList: [
                { fileName: 'sample_summary_log_b.csv', type: 'Data File', uploadedBy: 'Daniel Brooks', uploadedOn: '2026-04-02 (Sample)' },
                { fileName: 'sample_acknowledgement_b.pdf', type: 'Document', uploadedBy: 'Daniel Brooks', uploadedOn: '2026-04-03 (Sample)' },
                { fileName: 'sample_supporting_note_b.txt', type: 'Text Note', uploadedBy: 'Sophia Lin', uploadedOn: '2026-04-03 (Sample)' }
            ],
            timeline: buildEvidenceTimeline('Validated')
        },
        {
            id: 3,
            obligation: 'Sample Establishment Verification C',
            clientName: 'Initech Solutions',
            establishmentName: 'Initech Campus - Hyderabad',
            period: 'Sample Period 2026-02',
            reviewStatus: 'Correction Required',
            reviewComment: 'Sample note: Please attach updated placeholder summary sheet.',
            evidenceList: [
                { fileName: 'sample_verification_pack_c.pdf', type: 'Document', uploadedBy: 'Sophia Lin', uploadedOn: '2026-03-03 (Sample)' }
            ],
            timeline: buildEvidenceTimeline('Correction Required')
        },
        {
            id: 4,
            obligation: 'Sample Workforce Statement D',
            clientName: 'Wayne Enterprises',
            establishmentName: 'Wayne HQ - Delhi',
            period: 'Sample Period 2026-02',
            reviewStatus: 'Submitted',
            reviewComment: '',
            evidenceList: [
                { fileName: 'sample_statement_d.xlsx', type: 'Spreadsheet', uploadedBy: 'Elena Vance', uploadedOn: '2026-03-04 (Sample)' },
                { fileName: 'sample_checklist_d.pdf', type: 'Document', uploadedBy: 'Daniel Brooks', uploadedOn: '2026-03-04 (Sample)' }
            ],
            timeline: buildEvidenceTimeline('Submitted')
        },
        {
            id: 5,
            obligation: 'Sample Archive Evidence Check E',
            clientName: 'Stark Industries',
            establishmentName: 'Stark Tower - Mumbai',
            period: 'Sample Period 2026-01',
            reviewStatus: 'Approved',
            reviewComment: '',
            evidenceList: [
                { fileName: 'sample_archive_record_e.pdf', type: 'Document', uploadedBy: 'Sophia Lin', uploadedOn: '2026-02-02 (Sample)' },
                { fileName: 'sample_archive_index_e.csv', type: 'Data File', uploadedBy: 'Sophia Lin', uploadedOn: '2026-02-02 (Sample)' }
            ],
            timeline: buildEvidenceTimeline('Approved')
        }
    ];

    const sampleStatutorySetups = [
        {
            id: 1,
            clientId: 1,
            clientName: 'Acme Corporation',
            establishmentId: 1,
            establishmentName: 'Acme HQ - Mumbai',
            state: 'Maharashtra',
            statutoryType: 'EPF',
            applicable: 'Yes',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-15T10:30:00Z',
            updatedAt: '2025-02-10T14:20:00Z'
        },
        {
            id: 2,
            clientId: 1,
            clientName: 'Acme Corporation',
            establishmentId: 1,
            establishmentName: 'Acme HQ - Mumbai',
            state: 'Maharashtra',
            statutoryType: 'ESI',
            applicable: 'Yes',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-15T10:30:00Z',
            updatedAt: '2025-02-10T14:20:00Z'
        },
        {
            id: 3,
            clientId: 1,
            clientName: 'Acme Corporation',
            establishmentId: 1,
            establishmentName: 'Acme HQ - Mumbai',
            state: 'Maharashtra',
            statutoryType: 'PT',
            applicable: 'Yes',
            effectiveDate: '2025-04-01',
            approvalStatus: 'Pending Expert Sign-off',
            createdAt: '2025-03-20T09:15:00Z',
            updatedAt: '2025-03-20T09:15:00Z'
        },
        {
            id: 4,
            clientId: 1,
            clientName: 'Acme Corporation',
            establishmentId: 2,
            establishmentName: 'Acme Branch - Pune',
            state: 'Maharashtra',
            statutoryType: 'EPF',
            applicable: 'Yes',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-15T10:30:00Z',
            updatedAt: '2025-02-10T14:20:00Z'
        },
        {
            id: 5,
            clientId: 2,
            clientName: 'Globex Industries',
            establishmentId: 3,
            establishmentName: 'Globex Factory - Chennai',
            state: 'Tamil Nadu',
            statutoryType: 'EPF',
            applicable: 'Yes',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-10T11:00:00Z',
            updatedAt: '2025-02-05T16:45:00Z'
        },
        {
            id: 6,
            clientId: 2,
            clientName: 'Globex Industries',
            establishmentId: 3,
            establishmentName: 'Globex Factory - Chennai',
            state: 'Tamil Nadu',
            statutoryType: 'ESI',
            applicable: 'No',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-10T11:00:00Z',
            updatedAt: '2025-02-05T16:45:00Z'
        },
        {
            id: 7,
            clientId: 2,
            clientName: 'Globex Industries',
            establishmentId: 4,
            establishmentName: 'Globex Office - Bangalore',
            state: 'Karnataka',
            statutoryType: 'PT',
            applicable: 'Yes',
            effectiveDate: '2025-04-01',
            approvalStatus: 'Pending Expert Sign-off',
            createdAt: '2025-03-25T14:30:00Z',
            updatedAt: '2025-03-25T14:30:00Z'
        },
        {
            id: 8,
            clientId: 3,
            clientName: 'Initech Solutions',
            establishmentId: 5,
            establishmentName: 'Initech Campus - Hyderabad',
            state: 'Telangana',
            statutoryType: 'EPF',
            applicable: 'Yes',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-05T08:45:00Z',
            updatedAt: '2025-01-20T12:00:00Z'
        },
        {
            id: 9,
            clientId: 3,
            clientName: 'Initech Solutions',
            establishmentId: 5,
            establishmentName: 'Initech Campus - Hyderabad',
            state: 'Telangana',
            statutoryType: 'LWF',
            applicable: 'Not Confirmed',
            effectiveDate: '2025-07-01',
            approvalStatus: 'Pending Expert Sign-off',
            createdAt: '2025-06-15T10:00:00Z',
            updatedAt: '2025-06-15T10:00:00Z'
        },
        {
            id: 10,
            clientId: 4,
            clientName: 'Wayne Enterprises',
            establishmentId: 6,
            establishmentName: 'Wayne HQ - Delhi',
            state: 'Delhi',
            statutoryType: 'EPF',
            applicable: 'Yes',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-12T09:30:00Z',
            updatedAt: '2025-02-15T11:20:00Z'
        },
        {
            id: 11,
            clientId: 4,
            clientName: 'Wayne Enterprises',
            establishmentId: 6,
            establishmentName: 'Wayne HQ - Delhi',
            state: 'Delhi',
            statutoryType: 'ESI',
            applicable: 'Yes',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Pending Expert Sign-off',
            createdAt: '2025-01-12T09:30:00Z',
            updatedAt: '2025-02-15T11:20:00Z'
        },
        {
            id: 12,
            clientId: 5,
            clientName: 'Stark Industries',
            establishmentId: 8,
            establishmentName: 'Stark Tower - Mumbai',
            state: 'Maharashtra',
            statutoryType: 'EPF',
            applicable: 'Yes',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-08T13:15:00Z',
            updatedAt: '2025-02-01T10:45:00Z'
        },
        {
            id: 13,
            clientId: 5,
            clientName: 'Stark Industries',
            establishmentId: 9,
            establishmentName: 'Stark R&D - Pune',
            state: 'Maharashtra',
            statutoryType: 'PT',
            applicable: 'Yes',
            effectiveDate: '2025-04-01',
            approvalStatus: 'Pending Expert Sign-off',
            createdAt: '2025-03-28T16:20:00Z',
            updatedAt: '2025-03-28T16:20:00Z'
        },
        {
            id: 14,
            clientId: 5,
            clientName: 'Stark Industries',
            establishmentId: 8,
            establishmentName: 'Stark Tower - Mumbai',
            state: 'Maharashtra',
            statutoryType: 'LWF',
            applicable: 'No',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-08T13:15:00Z',
            updatedAt: '2025-02-01T10:45:00Z'
        }
    ];

    const obligationStatuses = ['Upcoming', 'Due soon', 'Overdue', 'Submitted', 'Approved'];

    const sampleOwners = [
        'Priya Sharma',
        'Rajesh Kumar',
        'Anita Desai',
        'Vikram Singh',
        'Meera Patel',
        'Arjun Reddy',
        'Sneha Gupta',
        'Karan Mehta'
    ];

    const sampleComplianceObligations = [
        {
            id: 1,
            name: 'EPF Monthly Return Filing',
            clientId: 1,
            clientName: 'Acme Corporation',
            establishmentId: 1,
            establishmentName: 'Acme HQ - Mumbai',
            dueDate: '2025-01-15',
            owner: 'Priya Sharma',
            status: 'Approved',
            evidence: ['EPF_Return_Jan2025.pdf', 'Challan_Jan2025.pdf'],
            createdAt: '2025-01-10T09:00:00Z',
            updatedAt: '2025-01-16T14:30:00Z'
        },
        {
            id: 2,
            name: 'ESI Monthly Contribution',
            clientId: 1,
            clientName: 'Acme Corporation',
            establishmentId: 1,
            establishmentName: 'Acme HQ - Mumbai',
            dueDate: '2025-01-21',
            owner: 'Rajesh Kumar',
            status: 'Approved',
            evidence: ['ESI_Challan_Jan2025.pdf'],
            createdAt: '2025-01-15T10:00:00Z',
            updatedAt: '2025-01-22T11:00:00Z'
        },
        {
            id: 3,
            name: 'Professional Tax Return',
            clientId: 1,
            clientName: 'Acme Corporation',
            establishmentId: 1,
            establishmentName: 'Acme HQ - Mumbai',
            dueDate: '2025-01-31',
            owner: 'Anita Desai',
            status: 'Submitted',
            evidence: ['PT_Return_Q4_2024.pdf', 'Payment_Receipt.pdf'],
            createdAt: '2025-01-20T14:00:00Z',
            updatedAt: '2025-02-01T09:30:00Z'
        },
        {
            id: 4,
            name: 'EPF Monthly Return Filing',
            clientId: 1,
            clientName: 'Acme Corporation',
            establishmentId: 2,
            establishmentName: 'Acme Branch - Pune',
            dueDate: '2025-02-15',
            owner: 'Priya Sharma',
            status: 'Approved',
            evidence: ['EPF_Return_Feb2025_Pune.pdf'],
            createdAt: '2025-02-10T09:00:00Z',
            updatedAt: '2025-02-16T14:30:00Z'
        },
        {
            id: 5,
            name: 'LWF Annual Return',
            clientId: 1,
            clientName: 'Acme Corporation',
            establishmentId: 1,
            establishmentName: 'Acme HQ - Mumbai',
            dueDate: '2025-02-28',
            owner: 'Vikram Singh',
            status: 'Due soon',
            evidence: [],
            createdAt: '2025-02-15T10:00:00Z',
            updatedAt: '2025-02-15T10:00:00Z'
        },
        {
            id: 6,
            name: 'EPF Monthly Return Filing',
            clientId: 2,
            clientName: 'Globex Industries',
            establishmentId: 3,
            establishmentName: 'Globex Factory - Chennai',
            dueDate: '2025-03-15',
            owner: 'Meera Patel',
            status: 'Overdue',
            evidence: [],
            createdAt: '2025-03-01T09:00:00Z',
            updatedAt: '2025-03-16T10:00:00Z'
        },
        {
            id: 7,
            name: 'ESI Monthly Contribution',
            clientId: 2,
            clientName: 'Globex Industries',
            establishmentId: 3,
            establishmentName: 'Globex Factory - Chennai',
            dueDate: '2025-03-21',
            owner: 'Arjun Reddy',
            status: 'Overdue',
            evidence: [],
            createdAt: '2025-03-10T10:00:00Z',
            updatedAt: '2025-03-22T11:00:00Z'
        },
        {
            id: 8,
            name: 'Professional Tax Return',
            clientId: 2,
            clientName: 'Globex Industries',
            establishmentId: 4,
            establishmentName: 'Globex Office - Bangalore',
            dueDate: '2025-03-31',
            owner: 'Sneha Gupta',
            status: 'Submitted',
            evidence: ['PT_Return_Q1_2025_Bangalore.pdf'],
            createdAt: '2025-03-20T14:00:00Z',
            updatedAt: '2025-04-01T09:30:00Z'
        },
        {
            id: 9,
            name: 'EPF Monthly Return Filing',
            clientId: 3,
            clientName: 'Initech Solutions',
            establishmentId: 5,
            establishmentName: 'Initech Campus - Hyderabad',
            dueDate: '2025-04-15',
            owner: 'Karan Mehta',
            status: 'Upcoming',
            evidence: [],
            createdAt: '2025-04-01T09:00:00Z',
            updatedAt: '2025-04-01T09:00:00Z'
        },
        {
            id: 10,
            name: 'LWF Half-Yearly Return',
            clientId: 3,
            clientName: 'Initech Solutions',
            establishmentId: 5,
            establishmentName: 'Initech Campus - Hyderabad',
            dueDate: '2025-04-30',
            owner: 'Priya Sharma',
            status: 'Upcoming',
            evidence: [],
            createdAt: '2025-04-10T10:00:00Z',
            updatedAt: '2025-04-10T10:00:00Z'
        },
        {
            id: 11,
            name: 'EPF Monthly Return Filing',
            clientId: 4,
            clientName: 'Wayne Enterprises',
            establishmentId: 6,
            establishmentName: 'Wayne HQ - Delhi',
            dueDate: '2025-05-15',
            owner: 'Rajesh Kumar',
            status: 'Upcoming',
            evidence: [],
            createdAt: '2025-05-01T09:00:00Z',
            updatedAt: '2025-05-01T09:00:00Z'
        },
        {
            id: 12,
            name: 'ESI Monthly Contribution',
            clientId: 4,
            clientName: 'Wayne Enterprises',
            establishmentId: 6,
            establishmentName: 'Wayne HQ - Delhi',
            dueDate: '2025-05-21',
            owner: 'Anita Desai',
            status: 'Upcoming',
            evidence: [],
            createdAt: '2025-05-10T10:00:00Z',
            updatedAt: '2025-05-10T10:00:00Z'
        },
        {
            id: 13,
            name: 'Professional Tax Return',
            clientId: 4,
            clientName: 'Wayne Enterprises',
            establishmentId: 7,
            establishmentName: 'Wayne Plant - Gurgaon',
            dueDate: '2025-05-31',
            owner: 'Vikram Singh',
            status: 'Due soon',
            evidence: [],
            createdAt: '2025-05-20T14:00:00Z',
            updatedAt: '2025-05-20T14:00:00Z'
        },
        {
            id: 14,
            name: 'EPF Monthly Return Filing',
            clientId: 5,
            clientName: 'Stark Industries',
            establishmentId: 8,
            establishmentName: 'Stark Tower - Mumbai',
            dueDate: '2025-06-15',
            owner: 'Meera Patel',
            status: 'Upcoming',
            evidence: [],
            createdAt: '2025-06-01T09:00:00Z',
            updatedAt: '2025-06-01T09:00:00Z'
        },
        {
            id: 15,
            name: 'ESI Monthly Contribution',
            clientId: 5,
            clientName: 'Stark Industries',
            establishmentId: 8,
            establishmentName: 'Stark Tower - Mumbai',
            dueDate: '2025-06-21',
            owner: 'Arjun Reddy',
            status: 'Due soon',
            evidence: [],
            createdAt: '2025-06-10T10:00:00Z',
            updatedAt: '2025-06-10T10:00:00Z'
        },
        {
            id: 16,
            name: 'LWF Annual Return',
            clientId: 5,
            clientName: 'Stark Industries',
            establishmentId: 9,
            establishmentName: 'Stark R&D - Pune',
            dueDate: '2025-06-30',
            owner: 'Sneha Gupta',
            status: 'Overdue',
            evidence: [],
            createdAt: '2025-06-15T10:00:00Z',
            updatedAt: '2025-07-01T11:00:00Z'
        },
        {
            id: 17,
            name: 'EPF Monthly Return Filing',
            clientId: 1,
            clientName: 'Acme Corporation',
            establishmentId: 1,
            establishmentName: 'Acme HQ - Mumbai',
            dueDate: '2025-07-15',
            owner: 'Priya Sharma',
            status: 'Upcoming',
            evidence: [],
            createdAt: '2025-07-01T09:00:00Z',
            updatedAt: '2025-07-01T09:00:00Z'
        },
        {
            id: 18,
            name: 'Professional Tax Return',
            clientId: 2,
            clientName: 'Globex Industries',
            establishmentId: 3,
            establishmentName: 'Globex Factory - Chennai',
            dueDate: '2025-07-31',
            owner: 'Rajesh Kumar',
            status: 'Upcoming',
            evidence: [],
            createdAt: '2025-07-15T14:00:00Z',
            updatedAt: '2025-07-15T14:00:00Z'
        },
        {
            id: 19,
            name: 'EPF Monthly Return Filing',
            clientId: 3,
            clientName: 'Initech Solutions',
            establishmentId: 5,
            establishmentName: 'Initech Campus - Hyderabad',
            dueDate: '2025-08-15',
            owner: 'Karan Mehta',
            status: 'Upcoming',
            evidence: [],
            createdAt: '2025-08-01T09:00:00Z',
            updatedAt: '2025-08-01T09:00:00Z'
        },
        {
            id: 20,
            name: 'ESI Monthly Contribution',
            clientId: 4,
            clientName: 'Wayne Enterprises',
            establishmentId: 7,
            establishmentName: 'Wayne Plant - Gurgaon',
            dueDate: '2025-08-21',
            owner: 'Anita Desai',
            status: 'Upcoming',
            evidence: [],
            createdAt: '2025-08-10T10:00:00Z',
            updatedAt: '2025-08-10T10:00:00Z'
        }
    ];

    let nextSetupId = 15;
    let nextObligationId = 21;

    function simulateDelay(ms = 500) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function simulateError(shouldError = false) {
        if (shouldError) {
            return Promise.reject(new Error('Failed to fetch statutory setups. Please try again.'));
        }
        return Promise.resolve();
    }

    return {
        async getClients() {
            await simulateDelay(200);
            return [...sampleClients];
        },

        async getEstablishments() {
            await simulateDelay(300);
            return [...sampleEstablishments];
        },

        async getStatutoryTypes() {
            await simulateDelay(100);
            return [...statutoryTypes];
        },

        async getApplicableOptions() {
            await simulateDelay(100);
            return [...applicableOptions];
        },

        async getApprovalStatuses() {
            await simulateDelay(100);
            return [...approvalStatuses];
        },

        async getStatutorySetups(filters = {}) {
            await simulateDelay(500);
            await simulateError(false);

            let filtered = [...sampleStatutorySetups];

            if (filters.clientId) {
                filtered = filtered.filter(s => s.clientId === parseInt(filters.clientId, 10));
            }

            if (filters.statutoryType) {
                filtered = filtered.filter(s => s.statutoryType === filters.statutoryType);
            }

            if (filters.approvalStatus) {
                filtered = filtered.filter(s => s.approvalStatus === filters.approvalStatus);
            }

            return {
                data: filtered,
                total: filtered.length
            };
        },

        async createStatutorySetup(data) {
            await simulateDelay(600);
            await simulateError(false);

            const client = sampleClients.find(c => c.id === parseInt(data.clientId, 10));
            const establishment = sampleEstablishments.find(e => e.id === parseInt(data.establishmentId, 10));

            const newSetup = {
                id: nextSetupId++,
                clientId: parseInt(data.clientId, 10),
                clientName: client?.name || 'Unknown Client',
                establishmentId: parseInt(data.establishmentId, 10),
                establishmentName: establishment?.name || 'Unknown Establishment',
                state: establishment?.state || data.state,
                statutoryType: data.statutoryType,
                applicable: data.applicable,
                effectiveDate: data.effectiveDate,
                approvalStatus: 'Pending Expert Sign-off',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            sampleStatutorySetups.push(newSetup);
            return { ...newSetup };
        },

        async updateStatutorySetup(id, data) {
            await simulateDelay(600);
            await simulateError(false);

            const index = sampleStatutorySetups.findIndex(s => s.id === parseInt(id, 10));
            if (index === -1) {
                throw new Error('Statutory setup not found');
            }

            const client = sampleClients.find(c => c.id === parseInt(data.clientId, 10));
            const establishment = sampleEstablishments.find(e => e.id === parseInt(data.establishmentId, 10));

            const existingSetup = sampleStatutorySetups[index];
            
            const updatedSetup = {
                id: parseInt(id, 10),
                clientId: parseInt(data.clientId, 10),
                clientName: client?.name || 'Unknown Client',
                establishmentId: parseInt(data.establishmentId, 10),
                establishmentName: establishment?.name || 'Unknown Establishment',
                state: establishment?.state || data.state,
                statutoryType: data.statutoryType,
                applicable: data.applicable,
                effectiveDate: data.effectiveDate,
                approvalStatus: existingSetup.approvalStatus,
                createdAt: existingSetup.createdAt,
                updatedAt: new Date().toISOString()
            };

            sampleStatutorySetups[index] = updatedSetup;
            return { ...updatedSetup };
        },

        async getComplianceObligations(filters = {}) {
            await simulateDelay(500);
            await simulateError(false);

            let filtered = [...sampleComplianceObligations];

            if (filters.clientId) {
                filtered = filtered.filter(o => o.clientId === parseInt(filters.clientId, 10));
            }

            if (filters.month) {
                filtered = filtered.filter(o => o.dueDate.startsWith(filters.month));
            }

            if (filters.status) {
                filtered = filtered.filter(o => o.status === filters.status);
            }

            return {
                data: filtered,
                total: filtered.length
            };
        },

        async getComplianceObligationById(id) {
            await simulateDelay(300);
            await simulateError(false);
            const obligation = sampleComplianceObligations.find(o => o.id === parseInt(id, 10));
            if (!obligation) {
                throw new Error('Compliance obligation not found');
            }
            return { ...obligation };
        },

        async getMonths() {
            await simulateDelay(100);
            const months = [...new Set(sampleComplianceObligations.map(o => o.dueDate.substring(0, 7)))];
            return months.sort().reverse();
        },

        async getObligationStatuses() {
            await simulateDelay(100);
            return [...obligationStatuses];
        },

        async getStatutoryOutputs(filters = {}) {
            await simulateDelay(400);
            await simulateError(false);

            let filtered = sampleStatutoryOutputs.map(item => ({ ...item }));

            if (filters.statutoryType) {
                filtered = filtered.filter(item => item.statutoryType === filters.statutoryType);
            }

            if (filters.approvalStatus) {
                filtered = filtered.filter(item => item.approvalStatus === filters.approvalStatus);
            }

            return {
                data: filtered,
                total: filtered.length
            };
        },

        async getOutputCatalogueStatuses() {
            await simulateDelay(100);
            return [...outputCatalogueStatuses];
        },

        async getGenerationHistory(filters = {}) {
            await simulateDelay(450);
            await simulateError(false);

            let filtered = sampleGenerationHistory.map(record => ({
                id: record.id,
                outputName: record.outputName,
                clientName: record.clientName,
                period: record.period,
                generatedOn: record.generatedOn,
                generatedBy: record.generatedBy,
                reviewerName: record.reviewerName,
                status: record.status
            }));

            if (filters.clientName) {
                filtered = filtered.filter(r => r.clientName === filters.clientName);
            }

            if (filters.outputName) {
                filtered = filtered.filter(r => r.outputName === filters.outputName);
            }

            if (filters.period) {
                filtered = filtered.filter(r => r.period === filters.period);
            }

            if (filters.status) {
                filtered = filtered.filter(r => r.status === filters.status);
            }

            return {
                data: filtered,
                total: filtered.length
            };
        },

        async getGenerationHistoryById(id) {
            await simulateDelay(300);
            await simulateError(false);

            const parsedId = parseInt(id, 10);
            const record = sampleGenerationHistory.find(r => r.id === parsedId);
            if (!record) {
                throw new Error('Generation history record not found.');
            }

            return {
                ...record,
                sourceInputs: { ...record.sourceInputs },
                exportEvidence: [...record.exportEvidence]
            };
        },

        async getGenerationHistoryFilterOptions() {
            await simulateDelay(150);
            const unique = (key) => [...new Set(sampleGenerationHistory.map(r => r[key]))].sort();
            return {
                clients: unique('clientName'),
                outputs: unique('outputName'),
                periods: [...new Set(sampleGenerationHistory.map(r => r.period))].sort().reverse(),
                statuses: unique('status')
            };
        },

        async getEvidenceReviewRecords(filters = {}) {
            await simulateDelay(450);
            await simulateError(false);

            let filtered = sampleEvidenceReviewRecords.map(record => ({
                id: record.id,
                obligation: record.obligation,
                clientName: record.clientName,
                establishmentName: record.establishmentName,
                period: record.period,
                evidenceCount: record.evidenceList.length,
                reviewStatus: record.reviewStatus
            }));

            if (filters.clientName) {
                filtered = filtered.filter(r => r.clientName === filters.clientName);
            }

            if (filters.reviewStatus) {
                filtered = filtered.filter(r => r.reviewStatus === filters.reviewStatus);
            }

            if (filters.period) {
                filtered = filtered.filter(r => r.period === filters.period);
            }

            return {
                data: filtered,
                total: filtered.length
            };
        },

        async getEvidenceReviewRecordById(id) {
            await simulateDelay(300);
            await simulateError(false);

            const parsedId = parseInt(id, 10);
            const record = sampleEvidenceReviewRecords.find(r => r.id === parsedId);
            if (!record) {
                throw new Error('Compliance evidence record not found.');
            }

            return {
                ...record,
                evidenceCount: record.evidenceList.length,
                evidenceList: record.evidenceList.map(ev => ({ ...ev })),
                timeline: record.timeline.map(step => ({ ...step }))
            };
        },

        async getEvidenceReviewFilterOptions() {
            await simulateDelay(150);
            const unique = (key) => [...new Set(sampleEvidenceReviewRecords.map(r => r[key]))].sort();
            return {
                clients: unique('clientName'),
                statuses: unique('reviewStatus'),
                periods: [...new Set(sampleEvidenceReviewRecords.map(r => r.period))].sort().reverse()
            };
        },

        async updateEvidenceReviewStatus(id, newStatus, comment = '') {
            await simulateDelay(350);
            await simulateError(false);

            const parsedId = parseInt(id, 10);
            const record = sampleEvidenceReviewRecords.find(r => r.id === parsedId);
            if (!record) {
                throw new Error('Compliance evidence record not found.');
            }

            record.reviewStatus = newStatus;
            if (typeof comment === 'string') {
                record.reviewComment = comment.trim();
            }
            record.timeline = buildEvidenceTimeline(newStatus);

            return {
                ...record,
                evidenceCount: record.evidenceList.length,
                evidenceList: record.evidenceList.map(ev => ({ ...ev })),
                timeline: record.timeline.map(step => ({ ...step }))
            };
        },

        async approveEvidenceReviewRecord(id) {
            return this.updateEvidenceReviewStatus(id, 'Approved', '');
        },

        async sendBackEvidenceReviewRecord(id, comment) {
            const trimmedComment = (comment || '').trim();
            if (!trimmedComment) {
                throw new Error('A comment is required before sending back this record.');
            }
            return this.updateEvidenceReviewStatus(id, 'Correction Required', trimmedComment);
        }
    };
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ComplianceService;
}