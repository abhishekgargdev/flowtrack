import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';
import { getSessionUser, unauthorizedResponse } from '@/lib/auth-server';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const { id } = await params;

    const masterStage = await dataStore.getMasterStageById(session.userId, id);
    if (masterStage) {
      return NextResponse.json({ success: true, data: masterStage, isMaster: true });
    }

    const match = await dataStore.getStoryByStageId(session.userId, id);
    if (match) {
      return NextResponse.json({
        success: true,
        data: { ...match.stage, storyNumber: match.story.storyId, storyTitle: match.story.title },
        isMaster: false,
      });
    }

    return NextResponse.json(
      { success: false, error: { code: 'NOT_FOUND', message: 'Delivery stage not found' } },
      { status: 404 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to retrieve delivery stage' } },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const { id } = await params;
    const body = await req.json();

    const masterStage = await dataStore.getMasterStageById(session.userId, id);
    if (masterStage) {
      const updatedMaster = await dataStore.updateMasterStage(session.userId, masterStage.id, body);
      return NextResponse.json({
        success: true,
        data: updatedMaster,
        message: `Delivery stage ${updatedMaster?.name} updated successfully`,
      });
    }

    const match = await dataStore.getStoryByStageId(session.userId, id);
    if (!match) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Delivery stage not found' } },
        { status: 404 }
      );
    }

    const updated = await dataStore.updateStage(session.userId, match.story.id, id, body);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Failed to update delivery stage' } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updated,
      message: `Stage ${updated.name} updated successfully`,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to update delivery stage' } },
      { status: 500 }
    );
  }
}

export const PUT = PATCH;

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const { id } = await params;

    const masterStage = await dataStore.getMasterStageById(session.userId, id);
    if (masterStage) {
      const deletedMaster = await dataStore.deleteMasterStage(session.userId, masterStage.id);
      if (deletedMaster) {
        return NextResponse.json({
          success: true,
          message: `Delivery stage ${masterStage.name} deleted successfully`,
        });
      }
    }

    const match = await dataStore.getStoryByStageId(session.userId, id);
    if (!match) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Stage not found' } },
        { status: 404 }
      );
    }

    const deleted = await dataStore.deleteStage(session.userId, match.story.id, id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Failed to delete stage' } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Stage deleted successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to delete stage' } },
      { status: 500 }
    );
  }
}
