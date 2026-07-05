const PORT = 5000;
const BASE_URL = `http://localhost:${PORT}/api`;

// We require the prisma client from the backend codebase to inspect the SQLite file directly
const prisma = require('../backend/src/services/prismaService');

async function runTests() {
  console.log('🚀 Starting API Integration Tests...\n');

  let testPassed = true;

  try {
    // 1. Super Admin Login
    console.log('⏳ Test 1: Super Admin Login...');
    const superAdminLoginRes = await fetch(`${BASE_URL}/auth/super-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'super@platform.com',
        password: 'superpassword123'
      })
    });
    
    if (superAdminLoginRes.status !== 200) {
      throw new Error(`Super Admin Login failed: status ${superAdminLoginRes.status}`);
    }
    const { token: superToken } = await superAdminLoginRes.json();
    console.log('✅ Super Admin login succeeded!\n');

    // 2. Create a test organization
    console.log('⏳ Test 2: Create Organization...');
    const orgName = `Test Org ${Date.now()}`;
    const orgSlug = `test-org-${Date.now()}`;
    const createOrgRes = await fetch(`${BASE_URL}/organizations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${superToken}`
      },
      body: JSON.stringify({ name: orgName, slug: orgSlug })
    });

    if (createOrgRes.status !== 201) {
      throw new Error(`Create Organization failed: status ${createOrgRes.status}`);
    }
    const orgData = await createOrgRes.json();
    console.log(`✅ Organization '${orgName}' created successfully!\n`);

    // 3. Register Org Admin
    console.log('⏳ Test 3: Org Admin Signup...');
    const signupRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: `admin@${orgSlug}.com`,
        password: 'password123',
        organizationSlug: orgSlug
      })
    });

    if (signupRes.status !== 201) {
      throw new Error(`Org Admin signup failed: status ${signupRes.status}`);
    }
    const signupData = await signupRes.json();
    const adminToken = signupData.token;
    console.log(`✅ Org Admin registered: ${signupData.user.email}\n`);

    // 4. Create Feature Flag
    console.log('⏳ Test 4: Create Feature Flag (Default OFF)...');
    const flagRes = await fetch(`${BASE_URL}/flags`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        featureKey: 'beta_editor',
        description: 'Enables markdown formatting editor',
        isEnabled: false
      })
    });

    if (flagRes.status !== 201) {
      throw new Error(`Create Feature Flag failed: status ${flagRes.status}`);
    }
    const flagData = await flagRes.json();
    console.log(`✅ Feature flag '${flagData.featureKey}' created (Enabled: ${flagData.isEnabled})!\n`);

    // 5. Query Non-Existent Flag (Expect 404)
    console.log('⏳ Test 5: End User Query on Non-Existent Flag (Expect 404)...');
    const checkMissingRes = await fetch(`${BASE_URL}/features/check?org=${orgSlug}&feature_key=invalid_key`);
    if (checkMissingRes.status !== 404) {
      throw new Error(`Missing feature check should return 404, got ${checkMissingRes.status}`);
    }
    const missingData = await checkMissingRes.json();
    console.log(`✅ Checked: Missing flag correctly returned 404 with error: "${missingData.error}"\n`);

    // 6. Update Feature Flag (Set to ON)
    console.log('⏳ Test 6: Toggle Feature Flag to ON...');
    const updateRes = await fetch(`${BASE_URL}/flags/${flagData.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({ isEnabled: true })
    });

    if (updateRes.status !== 200) {
      throw new Error(`Update Feature Flag failed: status ${updateRes.status}`);
    }
    const updatedFlagData = await updateRes.json();
    console.log(`✅ Feature flag '${updatedFlagData.featureKey}' toggled to Enabled: ${updatedFlagData.isEnabled}!\n`);

    // 7. Query Feature Flag (End User, Expect ON)
    console.log('⏳ Test 7: End User Check (Expect Enabled)...');
    const checkRes2 = await fetch(`${BASE_URL}/features/check?org=${orgSlug}&feature_key=beta_editor`);
    const checkData2 = await checkRes2.json();
    if (checkData2.enabled !== true) {
      throw new Error(`Feature should be enabled, got ${checkData2.enabled}`);
    }
    console.log(`✅ Feature key check returned enabled: true as expected!\n`);

    // 8. Soft Delete Feature Flag
    console.log('⏳ Test 8: Soft Delete Feature Flag...');
    const deleteRes = await fetch(`${BASE_URL}/flags/${flagData.id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${adminToken}`
      }
    });
    if (deleteRes.status !== 204) {
      throw new Error(`Soft delete failed with status ${deleteRes.status}`);
    }
    console.log('✅ Soft delete request completed!\n');

    // 9. Query Soft Deleted Flag (Expect 404)
    console.log('⏳ Test 9: End User Query on Soft Deleted Flag (Expect 404)...');
    const checkDeletedRes = await fetch(`${BASE_URL}/features/check?org=${orgSlug}&feature_key=beta_editor`);
    if (checkDeletedRes.status !== 404) {
      throw new Error(`Soft deleted feature check should return 404, got ${checkDeletedRes.status}`);
    }
    console.log('✅ Checked: Soft-deleted flag returned 404 successfully!\n');

    // 10. Database Soft Delete Verification
    console.log('⏳ Test 10: Database Retention Verification...');
    const dbFlag = await prisma.featureFlag.findUnique({
      where: { id: flagData.id }
    });
    if (!dbFlag) {
      throw new Error('Database verification failed: Record was physically deleted (hard deleted)!');
    }
    if (!dbFlag.isDeleted) {
      throw new Error(`Database verification failed: Record is still active (isDeleted = false)!`);
    }
    console.log('✅ Checked: Verified flag record still exists in SQLite database with isDeleted = true!\n');

    // 11. Re-create Soft Deleted Flag (Expect Restore)
    console.log('⏳ Test 11: Re-create Flag (Expect Restore)...');
    const restoreRes = await fetch(`${BASE_URL}/flags`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        featureKey: 'beta_editor',
        description: 'Restored editor access',
        isEnabled: true
      })
    });
    
    if (restoreRes.status !== 201) {
      throw new Error(`Recreate flag failed: status ${restoreRes.status}`);
    }
    const restoredFlagData = await restoreRes.json();
    
    // Inspect directly in DB to verify it was restored
    const dbRestoredFlag = await prisma.featureFlag.findUnique({
      where: { id: restoredFlagData.id }
    });
    if (dbRestoredFlag.isDeleted) {
      throw new Error('Database verification failed: Restored flag is still marked as deleted in DB.');
    }
    console.log(`✅ Checked: Flag restored successfully (ID: ${restoredFlagData.id}, isDeleted: ${dbRestoredFlag.isDeleted})!\n`);

    // 12. Tenant Isolation Check
    console.log('⏳ Test 12: Tenant Isolation Check...');
    const globexAdminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@globex.com',
        password: 'globexadmin123',
        organizationSlug: 'globex'
      })
    });
    
    if (globexAdminLoginRes.status !== 200) {
      throw new Error(`Globex admin login failed for isolation test`);
    }
    const { token: globexToken } = await globexAdminLoginRes.json();

    const crossedWriteRes = await fetch(`${BASE_URL}/flags/${flagData.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${globexToken}`
      },
      body: JSON.stringify({ isEnabled: false })
    });

    if (crossedWriteRes.status !== 404) {
      throw new Error(`Tenant Isolation violation! Cross-tenant write returned status ${crossedWriteRes.status} instead of 404`);
    }
    console.log('✅ Tenant Isolation verified! Cross-tenant write attempt was rejected with 404 Not Found.\n');

    // 13. Delete Organization Test
    console.log('⏳ Test 13: Delete Organization...');
    const deleteOrgRes = await fetch(`${BASE_URL}/organizations/${orgData.id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${superToken}`
      }
    });

    if (deleteOrgRes.status !== 204) {
      throw new Error(`Delete organization failed: status ${deleteOrgRes.status}`);
    }

    // Verify cascaded deletion in DB
    const dbOrg = await prisma.organization.findUnique({
      where: { id: orgData.id }
    });
    if (dbOrg) {
      throw new Error('Database verification failed: Organization record still exists in SQLite database!');
    }

    const dbUser = await prisma.user.findFirst({
      where: { organizationId: orgData.id }
    });
    if (dbUser) {
      throw new Error('Database verification failed: Cascaded deletion failed (User still exists)!');
    }

    const dbFlagVerify = await prisma.featureFlag.findFirst({
      where: { organizationId: orgData.id }
    });
    if (dbFlagVerify) {
      throw new Error('Database verification failed: Cascaded deletion failed (FeatureFlag still exists)!');
    }
    console.log('✅ Checked: Organization and all nested users/flags deleted successfully (Cascaded)!\n');

    console.log('🎉 All integration tests passed successfully! 🌟');
  } catch (error) {
    console.error(`❌ Test Suite failed: ${error.message}`);
    testPassed = false;
  } finally {
    await prisma.$disconnect();
  }

  process.exit(testPassed ? 0 : 1);
}

runTests();
