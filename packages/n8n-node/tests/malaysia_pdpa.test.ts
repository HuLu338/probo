// Copyright (c) 2026 Probo Inc <hello@probo.com>.
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in
// all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

import type { IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
	proboApiRequest,
	proboApiRequestAllItems,
} from '../nodes/Probo/GenericFunctions';
import { incidentFields } from '../nodes/Probo/actions/malaysiaPDPABreach/fields';
import { execute as createMalaysiaPDPABreach } from '../nodes/Probo/actions/malaysiaPDPABreach/create.operation';
import { execute as updateMalaysiaPDPABreach } from '../nodes/Probo/actions/malaysiaPDPABreach/update.operation';
import { execute as getMalaysiaPDPAProfile } from '../nodes/Probo/actions/malaysiaPDPA/get.operation';
import { execute as getProcessingActivity } from '../nodes/Probo/actions/processingActivity/get.operation';
import { execute as getAllProcessingActivities } from '../nodes/Probo/actions/processingActivity/getAll.operation';
import { execute as updateProcessingActivity } from '../nodes/Probo/actions/processingActivity/update.operation';
import { execute as createTIA } from '../nodes/Probo/actions/tia/create.operation';
import { execute as getTIA } from '../nodes/Probo/actions/tia/get.operation';
import { execute as getAllTIAs } from '../nodes/Probo/actions/tia/getAll.operation';
import { execute as updateTIA } from '../nodes/Probo/actions/tia/update.operation';

vi.mock('../nodes/Probo/GenericFunctions', () => ({
	proboApiRequest: vi.fn(),
	proboApiRequestAllItems: vi.fn(),
}));

type Operation = (this: IExecuteFunctions, itemIndex: number) => Promise<INodeExecutionData>;

const malaysiaPDPADPIAFields = [
	'malaysiaPDPADPIATotalDataSubjects',
	'malaysiaPDPADPIASensitiveDataSubjects',
	'malaysiaPDPADPIALegalOrSignificantEffects',
	'malaysiaPDPADPIASystematicMonitoring',
	'malaysiaPDPADPIAInnovativeTechnology',
	'malaysiaPDPADPIADenialOrRestrictionOfRights',
	'malaysiaPDPADPIALocationOrBehaviourTracking',
	'malaysiaPDPADPIAChildrenOrVulnerableDataSubjects',
	'malaysiaPDPADPIAHighRiskAutomatedDecisionMaking',
	'malaysiaPDPADPIAOtherHighRiskFactors',
	'malaysiaPDPADPIARecommendation',
	'malaysiaPDPADPIAReasons',
	'malaysiaPDPADPIAAssessedByProfileId',
	'malaysiaPDPADPIAAssessedAt',
	'malaysiaPDPADPIARuleVersion',
	'malaysiaPDPADPIARuleSource',
];

const malaysiaTransferFields = [
	'malaysiaTransferBasis',
	'malaysiaDestinationCountry',
	'malaysiaRecipientThirdPartyId',
	'malaysiaReceiverRegistrationNumber',
	'malaysiaReceiverContact',
	'malaysiaTransferPurpose',
	'malaysiaPersonalDataCategories',
	'malaysiaSafeguards',
	'malaysiaApprovalStatus',
	'malaysiaApprovedByProfileId',
	'malaysiaApprovalNotes',
	'malaysiaReviewedAt',
	'malaysiaNextReviewAt',
	'malaysiaReviewEvidence',
	'malaysiaRuleVersion',
	'malaysiaRuleSource',
];

const processingActivityOperations: Array<{
	name: string;
	execute: Operation;
	parameters: Record<string, unknown>;
	paginated: boolean;
}> = [
	{
		name: 'get',
		execute: getProcessingActivity,
		parameters: { processingActivityId: 'processing-activity-id' },
		paginated: false,
	},
	{
		name: 'get all',
		execute: getAllProcessingActivities,
		parameters: { organizationId: 'organization-id', returnAll: false, limit: 50 },
		paginated: true,
	},
	{
		name: 'update',
		execute: updateProcessingActivity,
		parameters: { id: 'processing-activity-id', runMalaysiaPDPADPIAScreening: false },
		paginated: false,
	},
];

const tiaOperations: Array<{
	name: string;
	execute: Operation;
	parameters: Record<string, unknown>;
	paginated: boolean;
}> = [
	{
		name: 'create',
		execute: createTIA,
		parameters: { processingActivityId: 'processing-activity-id', includeMalaysiaPDPA: false },
		paginated: false,
	},
	{
		name: 'get',
		execute: getTIA,
		parameters: { transferImpactAssessmentId: 'tia-id' },
		paginated: false,
	},
	{
		name: 'get all',
		execute: getAllTIAs,
		parameters: { organizationId: 'organization-id', returnAll: false, limit: 50 },
		paginated: true,
	},
	{
		name: 'update',
		execute: updateTIA,
		parameters: { id: 'tia-id', includeMalaysiaPDPA: false },
		paginated: false,
	},
];

function createContext(parameters: Record<string, unknown>): IExecuteFunctions {
	return {
		getNodeParameter: vi.fn(
			(name: string, _itemIndex: number, fallback?: unknown) => parameters[name] ?? fallback ?? '',
		),
	} as unknown as IExecuteFunctions;
}

function expectQueryToContain(query: string, fields: string[]): void {
	for (const field of fields) {
		expect(query).toContain(field);
	}
}

describe('Malaysia PDPA n8n operations', () => {
	const proboApiRequestMock = vi.mocked(proboApiRequest);
	const proboApiRequestAllItemsMock = vi.mocked(proboApiRequestAllItems);

	beforeEach(() => {
		proboApiRequestMock.mockReset();
		proboApiRequestMock.mockResolvedValue({ data: {} });
		proboApiRequestAllItemsMock.mockReset();
		proboApiRequestAllItemsMock.mockResolvedValue([]);
	});

	it('selects DPO assessment rule provenance when getting a profile', async () => {
		const context = {
			getNodeParameter: vi.fn().mockReturnValue('organization-id'),
		} as unknown as IExecuteFunctions;

		await getMalaysiaPDPAProfile.call(context, 0);

		expect(proboApiRequestMock).toHaveBeenCalledOnce();
		const [query, variables] = proboApiRequestMock.mock.calls[0];
		expect(query).toContain('ruleVersion');
		expect(query).toContain('ruleSource');
		expect(variables).toEqual({ organizationId: 'organization-id' });
	});

	it('selects phased-information and Commissioner confirmation status for breach operations', () => {
		expect(incidentFields).toContain('phasedInformationDueAt');
		expect(incidentFields).toContain('phasedInformationOverdue');
		expect(incidentFields).toContain('phasedInformationRequired');
		expect(incidentFields).toContain('phasedInformationSubmittedAt');
		expect(incidentFields).toContain('phasedInformationSubmissionReference');
		expect(incidentFields).toContain('phasedInformationSubmissionEvidence');
		expect(incidentFields).toContain('commissionerConfirmationPending');
	});

	it('passes the phased-information decision when creating a breach', async () => {
		await createMalaysiaPDPABreach.call(
			createContext({
				organizationId: 'organization-id',
				title: 'Customer records exposed',
				discoveredAt: '2026-08-25T08:00:00Z',
				awarenessAt: '2026-08-25T09:00:00Z',
				affectedDataSubjects: 10,
				affectedDataRecords: 20,
				personalDataTypes: 'Names and email addresses',
				potentialPhysicalHarm: false,
				potentialFinancialLoss: true,
				potentialCreditOrPropertyDamage: false,
				potentialIllegalUse: false,
				sensitivePersonalData: false,
				potentialIdentityFraud: false,
				notificationDecision: 'COMMISSIONER_AND_DATA_SUBJECTS',
				phasedInformationRequired: true,
				additionalFields: {},
			}),
			0,
		);

		const variables = proboApiRequestMock.mock.calls[0][1] as { input: Record<string, unknown> };
		expect(variables.input.phasedInformationRequired).toBe(true);
	});

	it('defaults phasedInformationRequired to false for legacy workflows omitting the parameter', async () => {
		const context = {
			getNodeParameter: vi.fn((name: string, _itemIndex: number, fallback?: unknown) => {
				const params: Record<string, unknown> = {
					organizationId: 'organization-id',
					title: 'Legacy workflow breach',
					discoveredAt: '2026-08-25T08:00:00Z',
					awarenessAt: '2026-08-25T09:00:00Z',
					affectedDataSubjects: 10,
					affectedDataRecords: 20,
					personalDataTypes: 'Names and email addresses',
					potentialPhysicalHarm: false,
					potentialFinancialLoss: false,
					potentialCreditOrPropertyDamage: false,
					potentialIllegalUse: false,
					sensitivePersonalData: false,
					potentialIdentityFraud: false,
					notificationDecision: 'PENDING',
					additionalFields: {},
				};
				if (name in params) return params[name];
				if (fallback !== undefined) return fallback;
				throw new Error(`Missing parameter: ${name}`);
			}),
		} as unknown as IExecuteFunctions;

		await createMalaysiaPDPABreach.call(context, 0);

		const variables = proboApiRequestMock.mock.calls[0][1] as { input: Record<string, unknown> };
		expect(variables.input.phasedInformationRequired).toBe(false);
	});

	it('propagates phased-information submission evidence when updating a breach', async () => {
		await updateMalaysiaPDPABreach.call(
			createContext({
				incidentId: 'incident-id',
				updateFields: {
					phasedInformationRequired: true,
					phasedInformationSubmittedAt: '2026-08-26T09:00:00Z',
					phasedInformationSubmissionReference: 'DBN-42-SUPPLEMENT',
					phasedInformationSubmissionEvidence: 'Receipt 42',
				},
				clearFields: [],
			}),
			0,
		);

		const variables = proboApiRequestMock.mock.calls[0][1] as { input: Record<string, unknown> };
		expect(variables.input).toMatchObject({
			id: 'incident-id',
			phasedInformationRequired: true,
			phasedInformationSubmittedAt: '2026-08-26T09:00:00Z',
			phasedInformationSubmissionReference: 'DBN-42-SUPPLEMENT',
			phasedInformationSubmissionEvidence: 'Receipt 42',
		});
	});

	it('clears phased-information submission evidence when clearFields includes phasedInformationSubmission', async () => {
		await updateMalaysiaPDPABreach.call(
			createContext({
				incidentId: 'incident-id',
				updateFields: {
					phasedInformationRequired: false,
				},
				clearFields: ['phasedInformationSubmission'],
			}),
			0,
		);

		const variables = proboApiRequestMock.mock.calls[0][1] as { input: Record<string, unknown> };
		expect(variables.input).toMatchObject({
			id: 'incident-id',
			phasedInformationRequired: false,
			phasedInformationSubmittedAt: null,
			phasedInformationSubmissionReference: null,
			phasedInformationSubmissionEvidence: null,
		});
	});

	it.each(processingActivityOperations)(
		'selects all Malaysia DPIA fields for processing activity $name',
		async ({ execute, parameters, paginated }) => {
			await execute.call(createContext(parameters), 0);

			const query = paginated
				? (proboApiRequestAllItemsMock.mock.calls[0][0] as string)
				: (proboApiRequestMock.mock.calls[0][0] as string);
			expectQueryToContain(query, malaysiaPDPADPIAFields);
		},
	);

	it.each(tiaOperations)(
		'selects all Malaysia transfer fields for TIA $name',
		async ({ execute, parameters, paginated }) => {
			await execute.call(createContext(parameters), 0);

			const query = paginated
				? (proboApiRequestAllItemsMock.mock.calls[0][0] as string)
				: (proboApiRequestMock.mock.calls[0][0] as string);
			expectQueryToContain(query, malaysiaTransferFields);
		},
	);
});
