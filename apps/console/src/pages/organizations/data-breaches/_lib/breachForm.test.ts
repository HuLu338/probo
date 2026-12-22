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

import type { TFunction } from "i18next";
import { describe, expect, it } from "vitest";

import {
  type BreachFormValues,
  breachValuesToMutationFields,
  createBreachFormSchema,
} from "./breachForm";

const t = ((key: string) => key) as TFunction;

function validValues(): BreachFormValues {
  return {
    title: "Customer records exposed",
    description: "",
    occurredAt: "2026-08-25T07:00",
    discoveredAt: "2026-08-25T08:00",
    awarenessAt: "2026-08-25T09:00",
    affectedDataSubjects: "10",
    affectedDataRecords: "20",
    personalDataTypes: "Names and email addresses",
    affectedSystem: "",
    likelyConsequences: "",
    containmentActions: "",
    potentialPhysicalHarm: false,
    potentialFinancialLoss: true,
    potentialCreditOrPropertyDamage: false,
    potentialIllegalUse: false,
    sensitivePersonalData: false,
    potentialIdentityFraud: false,
    notificationDecision: "COMMISSIONER_AND_DATA_SUBJECTS",
    decisionRationale: "Financial loss is possible",
    decisionEvidence: "Assessment 42",
    commissionerNotifiedAt: "2026-08-25T10:00",
    commissionerNotificationReference: "DBN-42",
    commissionerConfirmationReceivedAt: "",
    commissionerConfirmationReference: "",
    phasedInformationRequired: false,
    phasedInformationSubmittedAt: "",
    phasedInformationSubmissionReference: "",
    phasedInformationSubmissionEvidence: "",
    delayedNotificationReason: "",
    delayedNotificationEvidence: "",
    dataSubjectsNotifiedAt: "",
    dataSubjectsNotificationEvidence: "",
  };
}

describe("Malaysia PDPA breach phased-information form", () => {
  it("keeps the phased-information decision independent from Commissioner confirmation", () => {
    const values = validValues();
    values.commissionerConfirmationReceivedAt = "2026-08-25T11:00";
    values.commissionerConfirmationReference = "DBN-42-CONFIRM";
    const result = createBreachFormSchema(t).safeParse(values);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(breachValuesToMutationFields(result.data)).toMatchObject({
        commissionerConfirmationReceivedAt: new Date("2026-08-25T11:00").toISOString(),
        commissionerConfirmationReference: "DBN-42-CONFIRM",
        phasedInformationRequired: false,
        phasedInformationSubmittedAt: null,
        phasedInformationSubmissionReference: null,
        phasedInformationSubmissionEvidence: null,
      });
    }
  });

  it("accepts a complete phased-information submission", () => {
    const values = validValues();
    values.phasedInformationRequired = true;
    values.phasedInformationSubmittedAt = "2026-08-26T10:00";
    values.phasedInformationSubmissionReference = "DBN-42-SUPPLEMENT";
    values.phasedInformationSubmissionEvidence = "Submission receipt 42";

    const result = createBreachFormSchema(t).safeParse(values);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(breachValuesToMutationFields(result.data)).toMatchObject({
        phasedInformationRequired: true,
        phasedInformationSubmittedAt: new Date("2026-08-26T10:00").toISOString(),
        phasedInformationSubmissionReference: "DBN-42-SUPPLEMENT",
        phasedInformationSubmissionEvidence: "Submission receipt 42",
      });
    }
  });

  it("rejects submission evidence when phased information is not required", () => {
    const values = validValues();
    values.phasedInformationSubmittedAt = "2026-08-26T10:00";
    values.phasedInformationSubmissionReference = "DBN-42-SUPPLEMENT";
    values.phasedInformationSubmissionEvidence = "Submission receipt 42";

    const result = createBreachFormSchema(t).safeParse(values);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ path: ["phasedInformationRequired"] }),
        ]),
      );
    }
  });

  it("requires both a reference and evidence for a recorded submission", () => {
    const values = validValues();
    values.phasedInformationRequired = true;
    values.phasedInformationSubmittedAt = "2026-08-26T10:00";

    const result = createBreachFormSchema(t).safeParse(values);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ path: ["phasedInformationSubmissionReference"] }),
          expect.objectContaining({ path: ["phasedInformationSubmissionEvidence"] }),
        ]),
      );
    }
  });
});
