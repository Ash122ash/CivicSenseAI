import urllib.request
import urllib.parse
import json
import time

BASE_URL = "http://localhost:8085/api/v1"

def api_call(path, method="GET", data=None):
    url = f"{BASE_URL}{path}"
    req = urllib.request.Request(url, method=method)
    req.add_header("Content-Type", "application/json")
    if data:
        req.data = json.dumps(data).encode("utf-8")
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        error_body = e.read().decode("utf-8")
        try:
            return e.code, json.loads(error_body)
        except:
            return e.code, {"error": error_body}

def run_tests():
    print("==================================================")
    print("CIVICSENSE AI - END-TO-END WORKFLOW INTEGRATION TEST")
    print("==================================================")

    # 1. Citizen complaint submission
    print("\n[TEST 1] Citizen submits new complaint...")
    inc_payload = {
        "title": "Severe Cavity and Sinkhole near Central Cross",
        "description": "Asphalt depression 15cm deep causing severe hazard for two-wheelers.",
        "category": "POTHOLE",
        "latitude": 12.9716,
        "longitude": 77.5946,
        "address": "Central Cross Road, Ward 12",
        "landmark": "Near Public Library",
        "wardCode": "WARD-12",
        "imageUrl": "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800",
        "reporterEmail": "citizen@example.com"
    }
    status, res = api_call("/incidents", method="POST", data=inc_payload)
    assert status == 201, f"Expected 201, got {status}: {res}"
    incident_id = res["id"]
    print(f"-> SUCCESS: Incident created with ID: {incident_id}, Status: {res['status']}, Severity: {res['severity']}")

    # 2. Admin retrieves complaints list
    print("\n[TEST 2] Admin retrieves complaints registry...")
    status, res = api_call(f"/incidents/{incident_id}")
    assert status == 200, f"Expected 200, got {status}"
    assert res["id"] == incident_id
    print(f"-> SUCCESS: Incident {incident_id} found in official city registry.")

    # 3. Admin review action (Category override / verification)
    print("\n[TEST 3] Admin reviews and triages complaint...")
    status, res = api_call(f"/incidents/{incident_id}/category?category=POTHOLE", method="PATCH")
    assert status == 200
    print(f"-> SUCCESS: Category audited and confirmed as {res['category']}.")

    # 4. Check available field workers
    print("\n[TEST 4] Admin retrieves available field crews...")
    status, workers = api_call("/users")
    assert status == 200
    field_workers = [u for u in workers if u["role"] == "FIELD_WORKER"]
    assert len(field_workers) > 0
    assigned_worker = field_workers[0]
    print(f"-> SUCCESS: Found {len(field_workers)} field workers. Selected: {assigned_worker['fullName']} ({assigned_worker['email']})")

    # 5. Commit task assignment
    print("\n[TEST 5] Commit Work Order Assignment...")
    task_payload = {
        "incidentId": incident_id,
        "title": f"Patching Work Order for {incident_id}",
        "priority": "CRITICAL",
        "workerEmail": assigned_worker["email"],
        "workerName": assigned_worker["fullName"],
        "instructions": "Excavate sub-base to solid layer, compact cold-mix asphalt, and place perimeter cones.",
        "deadline": "2026-10-14T18:00:00Z",
        "actor": "Dr. Sarah Jenkins (Municipal Admin)"
    }
    status, task_res = api_call("/tasks", method="POST", data=task_payload)
    assert status == 201, f"Expected 201, got {status}: {task_res}"
    task_id = task_res["id"]
    print(f"-> SUCCESS: Task created {task_id}, status: {task_res['status']}")

    # 6. Verify incident status is updated to ASSIGNED
    status, inc_after_assign = api_call(f"/incidents/{incident_id}")
    assert inc_after_assign["status"] == "ASSIGNED", f"Expected ASSIGNED, got {inc_after_assign['status']}"
    print(f"-> SUCCESS: Incident status synchronized to ASSIGNED.")

    # 7. Prevent duplicate assignment conflict
    print("\n[TEST 7] Testing Conflict Prevention (Double Assignment Prevention)...")
    status, conflict_res = api_call("/tasks", method="POST", data=task_payload)
    assert status == 409, f"Expected 409 Conflict, got {status}: {conflict_res}"
    print(f"-> SUCCESS: Duplicate assignment correctly rejected with 409: {conflict_res.get('error')}")

    # 8. Field Worker views assigned task
    print("\n[TEST 8] Field worker fetches assigned tasks...")
    status, worker_tasks = api_call(f"/tasks?workerEmail={assigned_worker['email']}")
    assert status == 200
    my_task = next((t for t in worker_tasks if t["id"] == task_id), None)
    assert my_task is not None, "Task not found in worker queue"
    print(f"-> SUCCESS: Task {task_id} successfully appears in {assigned_worker['fullName']}'s queue.")

    # 9. Field worker starts task -> IN_PROGRESS
    print("\n[TEST 9] Worker starts task (transition to IN_PROGRESS)...")
    actor_encoded = urllib.parse.quote(assigned_worker['fullName'])
    status, task_in_prog = api_call(f"/tasks/{task_id}/status?status=IN_PROGRESS&actor={actor_encoded}", method="PATCH")
    assert status == 200
    assert task_in_prog["status"] == "IN_PROGRESS"
    print("-> SUCCESS: Task updated to IN_PROGRESS.")

    # 10. Field worker submits completion evidence photo
    print("\n[TEST 10] Worker submits completion evidence photo...")
    evidence_payload = {
        "photoUrl": "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?w=800",
        "notes": "Pothole filled with cold asphalt mix and mechanical tamper compaction. Deviation 0mm.",
        "actor": assigned_worker["fullName"]
    }
    status, task_submitted = api_call(f"/tasks/{task_id}/evidence", method="POST", data=evidence_payload)
    assert status == 200
    assert task_submitted["status"] == "REVIEW_REQUESTED"
    print(f"-> SUCCESS: Evidence submitted. Task moved to REVIEW_REQUESTED.")

    # 11. Admin inspects Verification Queue
    print("\n[TEST 11] Admin checks Verification Queue...")
    status, queue = api_call("/tasks/verification-queue")
    assert status == 200
    found_in_queue = any(t["id"] == task_id for t in queue)
    assert found_in_queue, "Task not found in verification queue"
    print(f"-> SUCCESS: Task {task_id} present in Resolution Verification Queue.")

    # 12. Admin verifies and approves repair
    print("\n[TEST 12] Admin verifies repair and signs off...")
    verify_payload = {
        "verifier": "Dr. Sarah Jenkins",
        "notes": "Field photo confirms solid compaction and grade alignment. Approved.",
        "approved": True
    }
    status, verified_res = api_call(f"/tasks/{task_id}/verify", method="POST", data=verify_payload)
    assert status == 200
    assert verified_res["status"] == "COMPLETED"
    print("-> SUCCESS: Task officially signed off as COMPLETED.")

    # 13. Verify final incident status is RESOLVED
    status, final_inc = api_call(f"/incidents/{incident_id}")
    assert final_inc["status"] == "RESOLVED"
    print(f"-> SUCCESS: Complaint {incident_id} officially synchronized to RESOLVED.")

    print("\n==================================================")
    print("ALL 13 END-TO-END WORKFLOW INTEGRATION TESTS PASSED!")
    print("==================================================")

if __name__ == "__main__":
    run_tests()
